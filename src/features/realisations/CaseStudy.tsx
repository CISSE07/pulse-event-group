import type { GalleryEvent, Study } from '@/data';
import Header from '@/components/Header';
import PulseLine from '@/components/PulseLine';
import Image from 'next/image';
import Arrow from '@/components/Arrow';

const fill = (value: string | undefined, placeholder: string) => value || placeholder;

// Page d'étude de cas : /realisations/<slug>. Le contenu vient de CASE_STUDIES (data.ts) ;
// tant qu'il n'est pas rempli, la page affiche des emplacements à compléter.
export default function CaseStudy({ ev, data, next }: { ev: GalleryEvent; data: Study; next: GalleryEvent }) {
  const title = fill(data.title, '[Nom de l’événement]');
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

        <Image width={1600} height={760} className="case__cover" src={ev.image} alt={ev.alt} loading="eager" sizes="100vw" />

        <section className="section case__story">
          {([
            ['Le brief', data.brief, '[Ce que le client attendait : l’occasion, le nombre d’invités, l’ambiance souhaitée, les contraintes de départ.]'],
            ['Le défi', data.challenge, '[Ce qui rendait le projet exigeant : délai, lieu, logistique, budget, attentes particulières.]'],
            ['Notre réponse', data.answer, '[Ce que vous avez imaginé et mis en place : concept, scénographie, prestataires, déroulé du jour J.]'],
          ] as const).map(([label, text, placeholder]) => (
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
              <Image width={640} height={480} key={i} src={src} alt={`${title}, photo ${i + 1}`} sizes="(max-width: 900px) 50vw, 33vw" />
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
    </>
  );
}
