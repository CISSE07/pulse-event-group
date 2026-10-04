import GalleryDetail, { useGalleryDetail } from './GalleryDetail.jsx';
import { GALLERY_EVENTS } from '../data.js';
import Img from './Img.jsx';

// Galerie sans effet de scroll (mobile, ou « mouvement réduit ») : une grille de photos.
// Sur grand écran, la galerie est la spirale du hero (HeroReel).
export default function Gallery() {
  const { detail, openAt, close, go } = useGalleryDetail(GALLERY_EVENTS.length);

  return (
    <section id="realisations" className="section gallery" aria-labelledby="gallery-title">
      <div className="gallery__head">
        <div className="eyebrow eyebrow--accent">PORTFOLIO</div>
        <h2 className="h2" id="gallery-title">Galerie</h2>
      </div>
      <div className="gallery__grid">
        {GALLERY_EVENTS.map((ev, i) => (
          <button
            key={ev.image}
            type="button"
            className="gallery__item"
            aria-label={`Voir le détail : ${ev.alt}`}
            onClick={(e) => openAt(i, e.currentTarget)}
          >
            <Img src={ev.image} alt="" sizes="(max-width: 900px) 50vw, 25vw" />
            <span className="gallery__cat">{ev.cat}</span>
          </button>
        ))}
      </div>
      {detail && <GalleryDetail detail={detail} onClose={close} onGo={go} />}
    </section>
  );
}
