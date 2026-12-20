import nodemailer, { type SendMailOptions } from 'nodemailer';
import { getPool } from '../src/server/database/pool';
import test from 'node:test';
import assert from 'node:assert/strict';
import { POST } from '../src/app/api/devis/route';
import { parseDevis } from '../src/server/validation';
import { confirmationEmail, notificationEmail } from '../src/server/emails';
import { FORM, LIMITS } from '../src/features/devis/options';

process.env.MAIL_DRY_RUN = '1';
delete process.env.DB_NAME;
const origin = 'https://site.example';
const send = (body: BodyInit, headers = {}) =>
  POST(new Request(origin + '/api/devis', { method: 'POST', body, headers }));

function quote() {
  const form = new FormData();
  const values = {
    type: FORM.types[0], guests: FORM.guests[0], duration: FORM.durations[0],
    date: '12/06/2027', name: 'Camille', email: 'camille@example.com',
    message: 'Une fête\navec un photobooth', website: '', _subject: 'Devis',
  };
  for (const [key, value] of Object.entries(values)) form.set(key, value);
  return form;
}

test('accepte les deux formats du formulaire, avec une date fixe ou flexible', async () => {
  const form = quote();
  assert.equal((await send(form, { origin })).status, 200);
  form.delete('date');
  form.set('date_flexible', 'Oui');
  const params = new URLSearchParams();
  form.forEach((value, key) => params.set(key, String(value)));
  assert.equal((await send(params)).status, 200);
});

test('refuse les champs invalides ou dupliqués et les fichiers', async () => {
  for (const [field, value] of [
    ['name', ' '], ['email', 'invalide'], ['name', 'Camille\nMartin'],
    ['type', 'inconnu'], ['date', '31/02/2027'], ['message', 'x'.repeat(LIMITS.message + 1)],
  ]) {
    const form = quote();
    form.set(field, value);
    assert.equal((await send(form)).status, 400, field);
  }
  const form = quote();
  form.append('name', 'Martin');
  assert.equal((await send(form)).status, 400);
  form.set('name', new Blob(['texte']));
  assert.equal((await send(form)).status, 400);
});

test('contrôle le format, la taille réelle et la provenance', async () => {
  assert.equal((await send('texte')).status, 415);
  assert.equal((await send(new URLSearchParams({ message: 'x'.repeat(33000) }))).status, 413);
  assert.equal((await send(quote(), { origin: 'https://autre.example' })).status, 403);
});

test('échappe les caractères HTML dans les deux courriels', () => {
  const form = quote();
  form.set('name', 'Anne&Léo');
  form.set('message', 'Bleu <vert>');
  const data = parseDevis(form);
  assert.ok(data);
  assert.match(notificationEmail(data).html, /Bleu &lt;vert&gt;/);
  assert.match(confirmationEmail(data).html, /Anne&amp;Léo/);
});

test('limite les envois répétés, sans compter le champ piège', async () => {
  const form = quote();
  form.set('email', 'limite@example.com');
  form.set('website', 'rempli');
  assert.equal((await send(form)).status, 200);
  form.set('website', '');
  for (const status of [200, 200, 200, 429]) assert.equal((await send(form)).status, status);
});

test('reconnaît le domaine du navigateur lorsque Next utilise une URL interne', async () => {
  const request = new Request('http://localhost:3178/api/devis', {
    method: 'POST',
    headers: { host: '127.0.0.1:3178', origin: 'http://127.0.0.1:3178', 'sec-fetch-site': 'same-origin' },
    body: quote(),
  });
  assert.equal((await POST(request)).status, 200);
});

test('les deux messages utilisent l’expéditeur enregistré et conservent leurs adresses de réponse', async t => {
  const env = process.env;
  process.env = { ...env, DB_NAME: 'test', DB_USER: 'test', DB_PASSWORD: 'test',
    SMTP_HOST: 'smtp.invalid', SMTP_USER: 'test', SMTP_PASS: 'test', MAIL_DRY_RUN: '0',
    MAIL_FROM: 'default@example.fr', MAIL_TO: 'agence@example.fr' };
  t.after(() => { process.env = env; });
  const sender = { name: 'Équipe', address: 'devis@example.fr' };
  const pool = getPool();
  const noop = async () => {};
  t.mock.method(pool, 'getConnection', async () => ({
    beginTransaction: noop, commit: noop, rollback: noop, release: noop,
    execute: async () => [{ insertId: 1 }],
  }));
  t.mock.method(pool, 'execute', async (sql: string) => sql.includes('FROM mail_settings') ? [[sender]] : [{}]);
  const messages: SendMailOptions[] = [];
  t.mock.method(nodemailer, 'createTransport', () => ({
    sendMail: async (message: SendMailOptions) => messages.push(message),
  }));
  const form = quote();
  form.set('email', 'client@example.fr');
  form.delete('date');
  form.set('date_flexible', 'Oui');
  assert.equal((await send(form)).status, 200);
  assert.deepEqual(messages.map(m => m.from), [sender, sender]);
  assert.deepEqual(messages[0].replyTo, { name: 'Camille', address: 'client@example.fr' });
  assert.equal(messages[1].replyTo, 'agence@example.fr');
});
