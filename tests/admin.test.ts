import test from 'node:test';
import assert from 'node:assert/strict';
import { hashPassword, verifyPassword } from '../src/server/auth/password';
import { canAccess } from '../src/server/auth/permissions';
import { eventInput, InputError } from '../src/modules/agency/records';

test('isole les accès du commercial, de la régie et de la direction', () => {
  assert.equal(canAccess('admin','journal'),true);
  assert.equal(canAccess('commercial','journal'),false);
  assert.equal(canAccess('operations','prospects'),false);
  assert.equal(canAccess('commercial','materiel'),false);
  assert.equal(canAccess('operations','materiel'),true);
});

test('valide les dates et calcule les budgets en centimes', () => {
  const form = new FormData();
  const values = { client: '1', title: 'Mariage', place: 'Paris', start: '2027-07-14T12:00', end: '2027-07-14T18:00', budget: '450,15' };
  for (const [k,v] of Object.entries(values)) form.set(k,v);
  assert.equal(eventInput(form).budget,45015);
  form.set('end',values.start);
  assert.throws(() => eventInput(form),InputError);
  form.set('end','2027-09-31T12:00');
  assert.throws(() => eventInput(form),InputError);
});

test('vérifie le mot de passe sans le stocker en clair', async () => {
  const password = 'Mot de passe fictif pour les tests';
  const encoded = await hashPassword(password);
  assert.equal(encoded.includes(password),false);
  assert.equal(await verifyPassword(password,encoded),true);
  assert.equal(await verifyPassword('incorrect',encoded),false);
});

test('réserve les paramètres de messagerie à la direction', () => {
  assert.equal(canAccess('admin','parametres'),true);
  assert.equal(canAccess('commercial','parametres'),false);
  assert.equal(canAccess('operations','parametres'),false);
});
