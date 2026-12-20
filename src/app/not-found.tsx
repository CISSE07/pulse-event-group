import SiteFooter from '@/components/SiteFooter';
import Header from '@/components/Header';
import Arrow from '@/components/Arrow';

export const metadata = { title: 'Page introuvable' };

// Page affichée pour une adresse qui n'existe pas.
export default function NotFound() {
  return (
    <>
      <div className="dark-top">
        <Header />
        <header className="legal-hero">
          <span className="eyebrow eyebrow--accent">ERREUR 404</span>
          <h1 className="legal-hero__title">Cette page n’existe pas.</h1>
          <div className="legal-hero__meta">
            <a href="/"><Arrow dir="left" />Retour à l’accueil</a>
            <a href="/#contact">Demander un devis<Arrow /></a>
          </div>
        </header>
      </div>
      <SiteFooter />
    </>
  );
}
