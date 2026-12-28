import Logo from '@/components/Logo';
import { databaseConfigured } from '@/server/database/pool';
import { turnstileConfig } from '@/server/security/turnstile';
import { Icon } from '../icons';
import SignInForm from './form';

export const metadata = { title: 'Connexion à l’espace agence' };

const messages = {
  base: 'La connexion est momentanément indisponible. Réessayez dans quelques instants.',
  limite: 'Trop de tentatives. Réessayez dans dix minutes.',
  robot: 'La vérification anti-robot a échoué ou expiré. Réessayez.',
  identifiants: 'Adresse e-mail ou mot de passe incorrect.',
};

export default async function SignIn({ searchParams }: { searchParams: Promise<{ erreur?: string }> }) {
  const { erreur } = await searchParams;
  const { siteKey, valid } = turnstileConfig();
  const configured = databaseConfigured() && valid;
  const error = !configured ? messages.base : erreur && Object.hasOwn(messages, erreur)
    ? messages[erreur as keyof typeof messages] : null;
  return <main className="signin">
    <div className="signin-photo">
      <svg viewBox="0 0 440 510" aria-hidden="true" fill="none" stroke="currentColor">
        <ellipse cx="220" cy="255" rx="206" ry="237"/>
        <ellipse cx="220" cy="255" rx="199" ry="230" opacity=".55"/>
      </svg>
      <Logo size="lg"/>
    </div>
    <section aria-labelledby="signin-title">
      <div className="signin-content">
        <small>Espace agence</small>
        <h1 id="signin-title">Connexion<span>.</span></h1>
        <p>Identifiez-vous pour accéder à votre espace de travail.</p>
        {error && <p role="alert">{error}</p>}
        <SignInForm configured={configured} siteKey={siteKey}/>
        <a href="/"><Icon name="arrow" size={16}/>Retour au site</a>
      </div>
    </section>
  </main>;
}
