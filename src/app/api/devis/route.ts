import { handleDevis } from '@/server/devis';

const MAX_BYTES = 32 * 1024;

function reject(status: number, error: string) {
  return Response.json({ ok: false, error }, { status });
}

export async function POST(request: Request) {
  const origin = request.headers.get('origin');
  // Next peut reconstruire request.url avec le nom interne du serveur.
  const url = new URL(request.url);
  const host = request.headers.get('host') || url.host;
  const sameOrigin = origin === `${url.protocol}//${host}`;
  const site = process.env.SITE_URL || process.env.VITE_SITE_URL;
  const configuredOrigin = site && origin === new URL(site).origin;
  if (request.headers.get('sec-fetch-site') === 'cross-site' ||
      (origin && !sameOrigin && !configuredOrigin)) {
    return reject(403, 'Origine non autorisée.');
  }

  const contentType = request.headers.get('content-type') || '';
  if (!/^(multipart\/form-data|application\/x-www-form-urlencoded)(?:;|$)/i.test(contentType)) {
    return reject(415, 'Format non pris en charge.');
  }
  if (!request.body) return reject(400, 'Formulaire vide.');
  if (Number(request.headers.get('content-length')) > MAX_BYTES) return reject(413, 'Formulaire trop volumineux.');

  let form: FormData;
  try {
    const reader = request.body.getReader();
    const bytes = new Uint8Array(MAX_BYTES);
    let offset = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (offset + value.byteLength > MAX_BYTES) {
        await reader.cancel();
        return reject(413, 'Formulaire trop volumineux.');
      }
      bytes.set(value, offset);
      offset += value.byteLength;
    }
    form = await new Response(bytes.subarray(0, offset), { headers: { 'Content-Type': contentType } }).formData();
  } catch {
    return reject(400, 'Formulaire illisible.');
  }
  const { status, body } = await handleDevis(form);
  return Response.json(body, { status });
}
