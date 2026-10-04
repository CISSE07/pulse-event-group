import { useEffect } from 'react';
import Header from './Header.jsx';
import Footer from './Footer.jsx';
import { LEGAL_PAGES } from '../legal.js';

// Pages /mentions-legales et /confidentialite. Le texte est dans src/legal.js.
export default function LegalPage({ page }) {
  const data = LEGAL_PAGES[page];

  useEffect(() => {
    document.title = `${data.title} — Pulse Event Group`;
    window.scrollTo(0, 0);
  }, [data.title]);

  return (
    <>
      <div className="dark-top"><Header /></div>
      <main className="legal">
        <header className="legal__head">
          <a href="/" className="case__back">← Retour à l’accueil</a>
          <h1 className="legal__title">{data.title}</h1>
          <p className="legal__updated">Dernière mise à jour : {data.updated}</p>
        </header>
        <div className="legal__body">
          {data.sections.map((section) => (
            <section key={section.title} className="legal__section">
              <h2>{section.title}</h2>
              {section.paragraphs.map((text, i) => <p key={i}>{text}</p>)}
            </section>
          ))}
        </div>
      </main>
      <Footer />
    </>
  );
}
