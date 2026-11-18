import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  // Adresse publique du site (ex. https://pulse-event.fr), utilisée pour l'aperçu des liens partagés.
  const siteUrl = (loadEnv(mode, process.cwd(), '').VITE_SITE_URL || '').replace(/\/$/, '');
  return {
    // En local, le formulaire envoie à /api/devis : redirigé vers le serveur de test (npm run api).
    server: { proxy: { '/api': 'http://localhost:8787' } },
    plugins: [
      react(),
      {
        name: 'site-url',
        transformIndexHtml: (html) => html.replaceAll('__SITE_URL__', siteUrl),
      },
    ],
  };
});
