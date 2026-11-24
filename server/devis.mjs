// Réception du formulaire de devis : validation, puis envoi des emails par SMTP (Nodemailer).
// Indépendant de l'hébergeur : la fonction Vercel (api/devis.js) et le serveur local appellent handleDevis().
import nodemailer from 'nodemailer';
import { confirmationEmail, notificationEmail } from './emails.mjs';

const FIELDS = ['type', 'date', 'date_flexible', 'place', 'guests', 'duration', 'message', 'name', 'email', 'phone', 'reach', 'website'];
const MAX = 3000;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const REQUIRED_ENV = ['SMTP_HOST', 'SMTP_USER', 'SMTP_PASS', 'MAIL_FROM', 'MAIL_TO'];

let transport;
function getTransport(env) {
  if (!transport) {
    const port = Number(env.SMTP_PORT || 465);
    transport = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port,
      secure: port === 465, // 465 : SSL direct ; 587 : STARTTLS
      auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
    });
  }
  return transport;
}

async function sendMail(env, { to, replyTo, subject, html }) {
  if (env.MAIL_DRY_RUN === '1') {
    console.log(`[test] email non envoyé → ${to} · « ${subject} »`);
    return;
  }
  await getTransport(env).sendMail({
    from: { name: env.MAIL_FROM_NAME || 'Pulse Event Group', address: env.MAIL_FROM },
    to,
    replyTo,
    subject,
    html,
  });
}

// Renvoie { status, body } ; `form` est un FormData (ou tout objet avec .get()).
export async function handleDevis(form, env) {
  const d = Object.fromEntries(FIELDS.map((k) => [k, String(form.get(k) ?? '').trim().slice(0, MAX)]));
  if (d.website) return { status: 200, body: { ok: true } }; // robot : on fait semblant d'accepter

  const missing = ['type', 'guests', 'duration', 'message', 'name'].filter((k) => !d[k]);
  if (missing.length || !EMAIL_RE.test(d.email)) {
    console.log(`✗ Demande refusée : champs manquants (${missing.join(', ') || 'email invalide'}).`);
    return { status: 400, body: { ok: false, error: 'Champs manquants ou email invalide.', fields: missing } };
  }
  const missingEnv = REQUIRED_ENV.filter((k) => !env[k]);
  if (env.MAIL_DRY_RUN !== '1' && missingEnv.length) {
    console.error(`Configuration manquante : ${missingEnv.join(', ')}`);
    return { status: 500, body: { ok: false, error: 'Service indisponible.' } };
  }

  try {
    const notif = notificationEmail(d);
    await sendMail(env, { to: env.MAIL_TO, replyTo: { name: d.name, address: d.email }, ...notif });
    const conf = confirmationEmail(d, { site: env.SITE_URL });
    await sendMail(env, { to: { name: d.name, address: d.email }, replyTo: env.MAIL_TO, ...conf });
    console.log(`✓ Demande de ${d.name} <${d.email}> : notification envoyée à ${env.MAIL_TO}, confirmation envoyée au client.`);
    return { status: 200, body: { ok: true } };
  } catch (err) {
    console.error('✗ Échec de l’envoi :', err.message);
    return { status: 502, body: { ok: false, error: 'L’envoi a échoué.' } };
  }
}
