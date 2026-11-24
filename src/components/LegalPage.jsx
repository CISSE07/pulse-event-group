import { useEffect, useState } from 'react';
import Header from './Header.jsx';
import Footer from './Footer.jsx';
import { LEGAL_ORDER, LEGAL_PAGES, LEGAL_SIGNATURE } from '../legal.js';
import Arrow from './Arrow.jsx';

const slug = (t) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

// Les passages entre crochets restent à compléter : on les surligne.
const withTodos = (text) =>
  text.split(/(\[[^\]]+\])/).map((part, i) => (part.startsWith('[') ? <mark key={i} className="legal__todo">{part}</mark> : part));

// Pages /mentions-legales et /confidentialite. Le texte est dans src/legal.js.
export default function LegalPage({ page }) {
  const data = LEGAL_PAGES[page];
  const others = LEGAL_ORDER.filter((k) => k !== page);
  const sections = data.sections.map((s) => ({ ...s, id: slug(s.title) }));
  const [active, setActive] = useState(sections[0]?.id);

  useEffect(() => {
    document.title = `${data.title} — Pulse Event Group`;
    window.scrollTo(0, 0);
  }, [data.title]);

  // Sommaire : la section en cours de lecture est mise en évidence.
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-12% 0px -70% 0px' }
    );
    sections.forEach((s) => { const el = document.getElementById(s.id); if (el) io.observe(el); });
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  return (
    <>
      <div className="dark-top">
        <Header />
        <header className="legal-hero">
          <a href="/" className="legal-hero__back"><Arrow dir="left" />Retour à l’accueil</a>
          <span className="eyebrow eyebrow--accent">INFORMATIONS LÉGALES</span>
          <h1 className="legal-hero__title">{data.title}</h1>
          <div className="legal-hero__meta">
            <span>Dernière mise à jour : {data.updated}</span>
            <span className="legal-hero__links">
              Voir aussi :
              {others.map((k) => <a key={k} href={`/${k}`}>{LEGAL_PAGES[k].short}<Arrow /></a>)}
            </span>
          </div>
        </header>
      </div>
      <main className="legal">
        <nav className="legal__toc" aria-label="Sommaire">
          <span className="legal__toc-title">SOMMAIRE</span>
          {sections.map((s) => (
            <a key={s.id} href={`#${s.id}`} className={active === s.id ? 'is-active' : ''} aria-current={active === s.id ? 'true' : undefined}>
              {s.title}
            </a>
          ))}
        </nav>
        <div className="legal__body">
          {data.intro && <p className="legal__intro">{withTodos(data.intro)}</p>}
          {sections.map((section) => (
            <section key={section.id} id={section.id} className="legal__section">
              <h2>{section.title}</h2>
              {section.paragraphs.map((text, i) => <p key={i}>{withTodos(text)}</p>)}
            </section>
          ))}
          <p className="legal__signature">{LEGAL_SIGNATURE}</p>
        </div>
      </main>
      <Footer />
    </>
  );
}
