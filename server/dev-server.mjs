// Serveur local pour tester le formulaire : npm run api (Vite redirige /api vers lui).
import { createServer } from 'node:http';
import { existsSync } from 'node:fs';
import { handleDevis } from './devis.mjs';

if (existsSync('.env')) process.loadEnvFile('.env');
const PORT = 8787;

createServer(async (req, res) => {
  if (req.method !== 'POST' || req.url !== '/api/devis') {
    res.writeHead(404).end();
    return;
  }
  const chunks = [];
  for await (const c of req) chunks.push(c);
  let form;
  try {
    form = await new Request('http://local', { method: 'POST', headers: req.headers, body: Buffer.concat(chunks) }).formData();
  } catch {
    res.writeHead(400, { 'content-type': 'application/json' }).end(JSON.stringify({ ok: false, error: 'Formulaire illisible.' }));
    return;
  }
  console.log(`→ Demande reçue (${new Date().toLocaleTimeString('fr-FR')})`);
  const { status, body } = await handleDevis(form, process.env);
  res.writeHead(status, { 'content-type': 'application/json' }).end(JSON.stringify(body));
}).listen(PORT, () => console.log(`API du formulaire : http://localhost:${PORT}/api/devis${process.env.MAIL_DRY_RUN === '1' ? ' (mode test, aucun email envoyé)' : ''}`));
