import Image from 'next/image';
import PulseLine from '@/components/PulseLine';
import { PARTNERS, TESTIMONIALS } from '@/data';

export default function Testimonials() {
  return (
    <section id="temoignages" className="section testimonials">
      <div className="testimonials__head">
        <div className="eyebrow">ILS NOUS ONT FAIT CONFIANCE</div>
        <h2 className="h2">Ce qu’en disent nos clients.</h2>
        <PulseLine width={160} />
      </div>
      <div className="testimonials__grid">
        {TESTIMONIALS.map((t, i) => (
          <figure key={i} className="quote">
            <svg className="quote__mark" width="34" height="26" viewBox="0 0 34 26" aria-hidden="true">
              <path d="M0 26V15C0 6.7 4.6 1.7 13 0l1.4 3.6C9.6 5 7.3 7.9 7 12h6v14H0zm19 0V15c0-8.3 4.6-13.3 13-15l1.4 3.6C28.6 5 26.3 7.9 26 12h6v14H19z" />
            </svg>
            <blockquote className="quote__text">{t.quote}</blockquote>
            <figcaption className="quote__author">
              <strong>{t.author}</strong>
              <span>{t.role}</span>
            </figcaption>
          </figure>
        ))}
      </div>
      <ul className="partners" aria-label="Clients et lieux partenaires">
        {PARTNERS.map((p) => (
          <li key={p.name} className="partners__item">
            {p.logo ? <Image width={160} height={44} src={p.logo} alt={p.name} loading="lazy" /> : <span>{p.name}</span>}
          </li>
        ))}
      </ul>
    </section>
  );
}
