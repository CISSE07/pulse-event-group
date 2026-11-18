import { useEffect } from 'react';
import Header from './Header.jsx';
import Footer from './Footer.jsx';
import PulseLine from './PulseLine.jsx';
import { CASE_STUDIES, GALLERY_EVENTS } from '../data.js';
import Img from './Img.jsx';
import Arrow from './Arrow.jsx';

const fill = (value, placeholder) => value || placeholder;

// Page d'étude de cas : /realisations/<slug>. Le contenu vient de CASE_STUDIES (data.js) ;
// tant qu'il n'est pas rempli, la page affiche des emplacements à compléter.
export default function CaseStudy({ slug }) {
  const index = GALLERY_EVENTS.findIndex((e) => e.slug === slug);
  const ev = GALLERY_EVENTS[index];
  const data = (ev && CASE_STUDIES[slug]) || {};
  const next = ev ? GALLERY_EVENTS[(index + 1) % GALLERY_EVENTS.length] : null;
  const title = fill(data.title, '[Nom de l’événement]');

  useEffect(() => {
    document.title = ev ? `${data.title || ev.cat.toLowerCase()} — Pulse Event Group` : 'Réalisation introuvable — Pulse Event Group';
    window.scrollTo(0, 0);
  }, [ev, data.title]);

  if (!ev) {
    return (
      <>
        <div className="dark-top"><Header /></div>
        <main className="section case-missing">
          <h1 className="h2">Cette réalisation n’existe pas.</h1>
          <a href="/#realisations" className="btn btn--dark">Voir toutes les réalisations</a>
        </main>
        <Footer />
      </>
    );
  }

  const figures = data.figures || [
    { value: '[chiffre]', label: '[invités]' },
    { value: '[chiffre]', label: '[semaines de préparation]' },
    { value: '[chiffre]', label: '[prestataires coordonnés]' },
  ];
  const photos = data.photos || Array.from({ length: 6 }, () => '');

  return (
    <>
      <div className="dark-top"><Header /></div>
      <main className="case">
        <section className="case__hero">
          <a href="/#realisations" className="case__back"><Arrow dir="left" />Toutes les réalisations</a>
          <div className="eyebrow eyebrow--accent">{ev.cat}</div>
          <h1 className="case__title">{title}</h1>
          <dl className="case__meta">
            <div><dt>CLIENT</dt><dd>{fill(data.client, '[Client]')}</dd></div>
            <div><dt>DATE</dt><dd>{fill(data.date, '[Date]')}</dd></div>
            <div><dt>LIEU</dt><dd>{fill(data.place, '[Lieu]')}</dd></div>
            <div><dt>INVITÉS</dt><dd>{fill(data.guests, '[Nombre d’invités]')}</dd></div>
          </dl>
        </section>

        <Img className="case__cover" src={ev.image} alt={ev.alt} loading="eager" sizes="100vw" />

        <section className="section case__story">
          {[
            ['Le brief', data.brief, '[Ce que le client attendait : l’occasion, le nombre d’invités, l’ambiance souhaitée, les contraintes de départ.]'],
            ['Le défi', data.challenge, '[Ce qui rendait le projet exigeant : délai, lieu, logistique, budget, attentes particulières.]'],
            ['Notre réponse', data.answer, '[Ce que vous avez imaginé et mis en place : concept, scénographie, prestataires, déroulé du jour J.]'],
          ].map(([label, text, placeholder]) => (
            <div key={label} className="case__block">
              <h2 className="case__label">{label}</h2>
              <p className="case__text">{fill(text, placeholder)}</p>
            </div>
          ))}
        </section>

        <section className="case__figures">
          {figures.map((f, i) => (
            <div key={i} className="case__figure">
              <span className="case__value">{f.value}</span>
              <span className="case__unit">{f.label}</span>
            </div>
          ))}
        </section>

        <figure className="section case__quote">
          <PulseLine width={140} />
          <blockquote>{fill(data.quote?.text, '[Citation du client sur l’événement et sur le travail avec l’équipe.]')}</blockquote>
          <figcaption>
            <strong>{fill(data.quote?.author, '[Prénom Nom]')}</strong> · {fill(data.quote?.role, '[Rôle]')}
          </figcaption>
        </figure>

        <section className="section case__photos">
          {photos.map((src, i) =>
            src ? (
              <Img key={i} src={src} alt={`${title}, photo ${i + 1}`} sizes="(max-width: 900px) 50vw, 33vw" />
            ) : (
              <div key={i} className="placeholder">[Photo {i + 1}]</div>
            )
          )}
        </section>

        <section className="case__cta">
          <h2 className="contact__title">Un projet <em>similaire</em> ?</h2>
          <a href="/#contact" className="btn btn--accent">Demander un devis</a>
          <a href={`/realisations/${next.slug}`} className="link link--light">Réalisation suivante : {next.cat.toLowerCase()}<Arrow /></a>
        </section>
      </main>
      <Footer />
    </>
  );
}
