import Image from 'next/image';
import { SERVICES } from '@/data';

export default function Services() {
  return (
    <section id="prestations" className="section services">
      <div className="services__head">
        <div className="stack-16">
          <div className="eyebrow">NOS PRESTATIONS</div>
          <h2 className="h2">Chaque événement, sur mesure.</h2>
        </div>
        <p className="services__intro">
          De la première idée au dernier invité, une seule équipe s’occupe de tout : lieu, décoration,
          prestataires et coordination le jour J.
        </p>
      </div>
      <div className="services__grid">
        {SERVICES.map((s) => (
          <article key={s.title} className="service">
            <Image width={640} height={320} className="service__photo" src={s.image} alt={s.alt} sizes="(max-width: 900px) 100vw, 33vw" />
            <h3 className="service__title">{s.title}</h3>
            <p className="service__text">{s.text}</p>
          </article>
        ))}
      </div>
      <a href="#contact" className="btn btn--dark services__cta">Demander un devis</a>
    </section>
  );
}
