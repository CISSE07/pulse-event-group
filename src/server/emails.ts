import type { Devis } from './validation';

// Gabarits HTML des emails (tableaux et styles en ligne : seul format fiable dans Gmail, Outlook, Apple Mail).
const C = { dark: '#17150F', cream: '#F7F6F4', paper: '#EFECE5', white: '#FDFCFB', muted: '#4A473F', line: '#DAD5CB', brass: '#B8955A', brassInk: '#7A5C2E' };
const SERIF = "'Cormorant Garamond', Georgia, 'Times New Roman', serif";
const SANS = "Manrope, 'Helvetica Neue', Arial, sans-serif";

export const escape = (v = '') =>
  String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] ?? c);

const firstName = (name = '') => name.trim().split(/\s+/)[0] || '';

function recapRows(d: Devis) {
  const rows = [
    ['TYPE', d.type],
    ['DATE', d.date || (d.date_flexible ? 'À définir' : '')],
    ['LIEU', d.place],
    ['INVITÉS', d.guests],
    ['DURÉE', d.duration],
  ].filter(([, v]) => v);
  return rows
    .map(([k, v]) => `<tr>
      <td style="padding:6px 16px 6px 0;font:700 11px ${SANS};letter-spacing:2px;color:${C.brassInk};vertical-align:top;white-space:nowrap">${k}</td>
      <td style="padding:6px 0;font:400 15px ${SANS};color:${C.dark}">${escape(v)}</td></tr>`)
    .join('');
}

function layout({ preheader, body, site }: { preheader: string; body: string; site?: string }) {
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Pulse Event Group</title></head>
<body style="margin:0;padding:0;background:${C.paper}">
<div style="display:none;max-height:0;overflow:hidden">${escape(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.paper}"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:${C.white}">
  <tr><td align="center" style="background:${C.dark};padding:28px 24px 22px">
    <div style="font:400 28px ${SERIF};letter-spacing:4px;color:${C.cream}">PULSE</div>
    <div style="font:500 9px ${SANS};letter-spacing:4px;color:${C.cream};padding-top:4px">— EVENT GROUP —</div>
    <div style="width:120px;height:1px;background:${C.brass};margin:16px auto 0;line-height:1px;font-size:1px">&nbsp;</div>
  </td></tr>
  <tr><td style="padding:32px 32px 28px">${body}</td></tr>
  <tr><td align="center" style="background:${C.dark};padding:22px 24px;font:400 12px/1.7 ${SANS};color:#C9C3B8">
    Pulse Event Group${site ? ` · <a href="${escape(site)}" style="color:#C9C3B8">${escape(site.replace(/^https?:\/\//, ''))}</a>` : ''}<br>
    Vous recevez cet email suite à votre demande de devis sur notre site.
  </td></tr>
</table></td></tr></table></body></html>`;
}

// Email envoyé au visiteur qui a rempli le formulaire.
export function confirmationEmail(d: Devis, { site }: { site?: string } = {}) {
  const name = firstName(d.name);
  const channels: Record<string, string> = { WhatsApp: 'par WhatsApp', Téléphone: 'par téléphone', Email: 'par email' };
  const reach = channels[d.reach] || 'rapidement';
  const body = `
    <h1 style="margin:0 0 16px;font:500 30px/1.15 ${SERIF};color:${C.dark}">Merci${name ? ` ${escape(name)}` : ''}, votre <em style="color:${C.brassInk}">photobooth</em> est entre de bonnes mains.</h1>
    <p style="margin:0 0 16px;font:400 15px/1.65 ${SANS};color:${C.muted}">Nous avons bien reçu votre demande de devis. Voici ce que vous nous avez indiqué :</p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.cream};border:1px solid ${C.line};border-radius:6px">
      <tr><td style="padding:14px 18px"><table role="presentation" cellpadding="0" cellspacing="0">${recapRows(d)}</table></td></tr>
    </table>
    <p style="margin:22px 0 10px;font:700 15px ${SANS};color:${C.dark}">La suite</p>
    <p style="margin:0 0 8px;font:400 14px/1.6 ${SANS};color:${C.muted}"><span style="font:500 20px ${SERIF};color:${C.brass}">1</span>&nbsp;&nbsp;Nous vérifions la disponibilité du photobooth et revenons vers vous ${reach}.</p>
    <p style="margin:0 0 18px;font:400 14px/1.6 ${SANS};color:${C.muted}"><span style="font:500 20px ${SERIF};color:${C.brass}">2</span>&nbsp;&nbsp;Vous recevez un devis détaillé ; votre date est réservée à sa signature et au versement de l’acompte.</p>
    <p style="margin:0 0 22px;font:400 15px/1.65 ${SANS};color:${C.muted}">Une précision à ajouter ? Répondez simplement à cet email.</p>
    ${site ? `<a href="${escape(site)}/#realisations" style="display:inline-block;background:${C.dark};color:${C.cream};text-decoration:none;font:700 14px ${SANS};padding:14px 24px;border-radius:5px">Voir nos réalisations</a>` : ''}
    <div style="height:1px;background:${C.line};margin:26px 0 16px;line-height:1px;font-size:1px">&nbsp;</div>
    <p style="margin:0;font:500 20px ${SERIF};color:${C.dark}">L'équipe Pulse</p>`;
  return {
    subject: `Nous avons bien reçu votre demande${name ? `, ${name}` : ''}`,
    html: layout({ preheader: 'Récapitulatif de votre demande de devis', body, site }),
  };
}

// Email envoyé à l'agence avec la demande complète.
export function notificationEmail(d: Devis) {
  const lines = [
    ['Nom', d.name], ['Email', d.email], ['Téléphone', d.phone], ['Contact préféré', d.reach],
    ['Type', d.type], ['Date', d.date || (d.date_flexible ? 'À définir' : '')], ['Lieu', d.place],
    ['Invités', d.guests], ['Durée', d.duration],
  ].filter(([, v]) => v);
  const body = `
    <h1 style="margin:0 0 16px;font:500 28px ${SERIF};color:${C.dark}">Nouvelle demande de devis</h1>
    <table role="presentation" cellpadding="0" cellspacing="0" style="margin-bottom:18px">${lines
      .map(([k, v]) => `<tr><td style="padding:4px 16px 4px 0;font:700 13px ${SANS};color:${C.muted}">${k}</td><td style="padding:4px 0;font:400 15px ${SANS};color:${C.dark}">${escape(v)}</td></tr>`)
      .join('')}</table>
    <p style="margin:0 0 6px;font:700 13px ${SANS};color:${C.muted}">Message</p>
    <p style="margin:0;font:400 15px/1.6 ${SANS};color:${C.dark};white-space:pre-wrap">${escape(d.message)}</p>
    <p style="margin:20px 0 0;font:400 13px ${SANS};color:${C.muted}">Répondez à cet email pour écrire directement à ${escape(d.name)}.</p>`;
  return { subject: `Nouvelle demande : ${d.type || 'événement'} · ${d.name}`, html: layout({ preheader: `${d.name} · ${d.type}`, body }) };
}
