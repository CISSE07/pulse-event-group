import 'server-only';
import { databaseConfigured } from './database/pool';
import { Conflict, receiveLead, updateDelivery } from '@/modules/agency/repository';
import { createHash } from 'node:crypto';
import { mailSender } from './mail-settings';
import nodemailer from 'nodemailer';
import { confirmationEmail, notificationEmail } from './emails';
import { parseDevis } from './validation';

// Fenêtre glissante locale à une instance du serveur.
const submissions: { time: number; recipient: string }[] = [];
function reserve(email: string) {
  const now = Date.now();
  while (submissions.length && submissions[0].time <= now - 60_000) submissions.shift();
  const recipient = createHash('sha256').update(email.toLowerCase()).digest('hex');
  if (submissions.length >= 30 || submissions.filter((s) => s.recipient === recipient).length >= 3) return false;
  submissions.push({ time: now, recipient });
  return true;
}

export async function handleDevis(form: FormData) {
  const ok = { status: 200, body: { ok: true } };
  if (form.get('website')) return ok;

  const d = parseDevis(form);
  if (!d) return { status: 400, body: { ok: false, error: 'Formulaire incomplet ou invalide.' } };
  if (!reserve(d.email)) return { status: 429, body: { ok: false, error: 'Veuillez réessayer dans une minute.' } };

  let leadId: number | undefined;
  if (databaseConfigured()) {
    try { leadId = await receiveLead(d); }
    catch (error) {
      if (error instanceof Conflict) return { status: 409, body: { ok: false, error: 'Cette date n’est plus disponible.' } };
      console.error('Enregistrement du devis indisponible.');
      return { status: 503, body: { ok: false, error: 'Veuillez réessayer ultérieurement.' } };
    }
  }

  async function delivery(status: 'envoye' | 'simulation' | 'echec') {
    if (leadId) {
      try { await updateDelivery(leadId, status); }
      catch { console.error('Statut de notification indisponible.'); }
    }
  }

  const { SMTP_HOST, SMTP_USER, SMTP_PASS, MAIL_TO, SITE_URL } = process.env;
  const port = Number(process.env.SMTP_PORT || 465);
  const dryRun = process.env.MAIL_DRY_RUN === '1';
  if (!dryRun && (!SMTP_HOST || !SMTP_USER || !SMTP_PASS || !MAIL_TO ||
      !Number.isInteger(port) || port < 1 || port > 65535)) {
    await delivery('echec');
    return leadId ? ok : { status: 500, body: { ok: false, error: 'Service indisponible.' } };
  }

  try {
    const site = SITE_URL && /^https?:\/\//i.test(SITE_URL) ? new URL(SITE_URL).origin : undefined;
    const notification = notificationEmail(d);
    const confirmation = confirmationEmail(d, { site });
    if (dryRun) {
      await delivery('simulation');
      return ok;
    }

    const from = await mailSender();
    if (!from.address) {
      await delivery('echec');
      return leadId ? ok : { status: 500, body: { ok: false, error: 'Service indisponible.' } };
    }
    const transport = nodemailer.createTransport({
      host: SMTP_HOST, port, secure: port === 465, requireTLS: port !== 465,
      auth: { user: SMTP_USER, pass: SMTP_PASS },
      connectionTimeout: 10_000, greetingTimeout: 10_000, socketTimeout: 20_000,
      disableFileAccess: true, disableUrlAccess: true,
    });
    const visitor = { name: d.name, address: d.email };
    await transport.sendMail({ from, to: MAIL_TO, replyTo: visitor, ...notification });
    await transport.sendMail({ from, to: visitor, replyTo: MAIL_TO, ...confirmation });
    await delivery('envoye');
    return ok;
  } catch {
    console.error('Échec de l’envoi du devis.');
    await delivery('echec');
    return leadId ? ok : { status: 502, body: { ok: false, error: 'L’envoi a échoué.' } };
  }
}
