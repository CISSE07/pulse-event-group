import Image from 'next/image';

const ICON = {
  camera: (
    <>
      <path d="M4 8h3l1.6-2.4h6.8L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z" />
      <circle cx="12" cy="13" r="3.6" />
    </>
  ),
  screen: (
    <>
      <rect x="5" y="3" width="14" height="18" rx="2" />
      <rect x="8" y="6.5" width="8" height="7" rx="1" />
      <path d="M10 17.5h4" />
    </>
  ),
  light: (
    <>
      <path d="M4 10a8 5 0 0 1 16 0z" />
      <path d="M12 10v10M9 20h6" />
      <path d="M12 5V3" />
    </>
  ),
};

// Le matériel de la borne.
const GEAR = [
  { icon: 'camera', title: 'Appareil photo Canon', text: 'Des photos nettes et lumineuses, avec la qualité d’un vrai appareil photo.' },
  { icon: 'screen', title: 'Logiciel LumaBooth', text: 'L’écran de la borne guide vos invités, avec un habillage photo aux couleurs de votre événement.' },
  { icon: 'light', title: 'Flash Godox et fond blanc', text: 'Un éclairage studio doux grâce au flash et à son parapluie, sur un fond blanc épuré.' },
] as const;

export default function Photobooth() {
  return (
    <section id="photobooth" className="section photobooth">
      <div className="photobooth__top">
        <Image
          src="/photobooth-logo.png"
          sizes="(max-width: 900px) 260px, 400px"
          alt="Logo Photobooth Pulse Event Group"
          className="photobooth__logo"
          width="818"
          height="921"
          loading="lazy"
        />
        <div className="photobooth__body">
          <div className="eyebrow">PHOTOBOOTH PULSE</div>
          <h2 className="h2">Le souvenir que vos invités emportent.</h2>
          <p className="lead lead--muted">
            Une borne photo élégante, installée et animée par notre équipe, qui s’intègre à la décoration de
            votre événement.
          </p>
          <a href="#contact" className="btn btn--dark">Réserver le photobooth</a>
        </div>
      </div>

      <div className="gear">
        <span className="eyebrow gear__title">LE MATÉRIEL</span>
        <ul className="gear__list">
          {GEAR.map((g) => (
            <li key={g.title} className="gear__item">
              <span className="gear__icon" aria-hidden="true">
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">{ICON[g.icon]}</svg>
              </span>
              <h3>{g.title}</h3>
              <p>{g.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
