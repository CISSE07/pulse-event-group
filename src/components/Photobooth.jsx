import Img from './Img.jsx';

export default function Photobooth() {
  return (
    <section id="photobooth" className="section photobooth">
      <Img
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
    </section>
  );
}
