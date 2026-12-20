import LegalToc from './LegalToc';
import Header from '@/components/Header';
import { LEGAL_ORDER, LEGAL_PAGES, LEGAL_SIGNATURE } from '@/legal';
import Arrow from '@/components/Arrow';

const slug = (t: string) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

// Les passages entre crochets restent à compléter : on les surligne.
const withTodos = (text: string) =>
  text.split(/(\[[^\]]+\])/).map((part, i) => (part.startsWith('[') ? <mark key={i} className="legal__todo">{part}</mark> : part));

// Pages /mentions-legales et /confidentialite. Le texte est dans src/legal.ts.
export default function LegalPage({ page }: { page: import('@/legal').LegalKey }) {
  const data = LEGAL_PAGES[page];
  const others = LEGAL_ORDER.filter((k) => k !== page);
  const sections = data.sections.map((s) => ({ ...s, id: slug(s.title) }));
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
        <LegalToc sections={sections.map(({ id, title }) => ({ id, title }))} />
        <div className="legal__body">
          {'intro' in data && data.intro && <p className="legal__intro">{withTodos(data.intro)}</p>}
          {sections.map((section) => (
            <section key={section.id} id={section.id} className="legal__section">
              <h2>{section.title}</h2>
              {section.paragraphs.map((text, i) => <p key={i}>{withTodos(text)}</p>)}
            </section>
          ))}
          <p className="legal__signature">{LEGAL_SIGNATURE}</p>
        </div>
      </main>
    </>
  );
}
