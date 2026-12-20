'use client';

import { usePinEnabled } from '@/hooks';
import GalleryDetail, { useGalleryDetail } from './GalleryDetail';
import { type GalleryEvent } from '@/data';
import Image from 'next/image';
import { REEL_COUNT } from './HeroReel';

// Galerie sans effet de scroll (mobile, ou « mouvement réduit ») : une grille de photos.
// Sur grand écran, la galerie est la spirale du hero (HeroReel).
export default function Gallery({ gallery }: { gallery: GalleryEvent[] }) {
  const pinned = usePinEnabled();
  const { detail, openAt, close, go } = useGalleryDetail(gallery.length);

  const offset = pinned ? REEL_COUNT : 0;
  if (gallery.length <= offset) return null;
  return (
    <section id={pinned ? undefined : "realisations"} className="section gallery" aria-labelledby="gallery-title">
      <div className="gallery__head">
        <div className="eyebrow eyebrow--accent">PORTFOLIO</div>
        <h2 className="h2" id="gallery-title">Galerie</h2>
      </div>
      <div className="gallery__grid">
        {gallery.slice(offset).map((ev, i) => (
          <button
            key={ev.slug}
            type="button"
            className="gallery__item"
            aria-label={`Voir le détail : ${ev.alt}`}
            onClick={(e) => openAt(i + offset, e.currentTarget)}
          >
            <Image fill src={ev.image} alt="" sizes="(max-width: 900px) 50vw, 25vw" />
            <span className="gallery__cat">{ev.cat}</span>
          </button>
        ))}
      </div>
      {detail && <GalleryDetail gallery={gallery} detail={detail} onClose={close} onGo={go} />}
    </section>
  );
}
