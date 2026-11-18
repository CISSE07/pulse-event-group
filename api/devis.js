// Fonction Vercel : POST /api/devis (formulaire de devis).
// Les variables SMTP_*, MAIL_* et SITE_URL se déclarent dans Vercel > Settings > Environment Variables.
import { handleDevis } from '../server/devis.mjs';

export async function POST(request) {
  let form;
  try {
    form = await request.formData();
  } catch {
    return Response.json({ ok: false, error: 'Formulaire illisible.' }, { status: 400 });
  }
  const { status, body } = await handleDevis(form, process.env);
  return Response.json(body, { status });
}
