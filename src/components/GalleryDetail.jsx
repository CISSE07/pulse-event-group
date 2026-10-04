import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { GALLERY_EVENTS } from '../data.js';
import Img from './Img.jsx';

// Quatre autres photos de la galerie, pour les vignettes de la fiche.
const thumbsOf = (i) => [1, 2, 3, 4].map((d) => GALLERY_EVENTS[(i + d) % GALLERY_EVENTS.length]);

// État de la fiche : quelle photo est ouverte, et depuis quel rectangle à l'écran elle s'ouvre.
export function useGalleryDetail(count) {
  const [detail, setDetail] = useState(null);
  const openAt = useCallback((index, el) => {
    const r = el.getBoundingClientRect();
    setDetail({ index, rect: { top: r.top, left: r.left, right: r.right, bottom: r.bottom }, count });
  }, [count]);
  const close = useCallback(() => setDetail(null), []);
  const go = useCallback((index) => setDetail((d) => (d ? { ...d, index } : d)), []);
  return { detail, openAt, close, go };
}

export default function GalleryDetail({ detail, onClose, onGo }) {
  const ref = useRef(null);
  const [vars, setVars] = useState(null);
  const [closing, setClosing] = useState(false);
  const [swap, setSwap] = useState(0);
  const first = useRef(true);
  const { index, rect, count } = detail;
  const ev = GALLERY_EVENTS[index % GALLERY_EVENTS.length];

  // L'ouverture part du rectangle de la photo cliquée.
  useLayoutEffect(() => {
    const box = ref.current.getBoundingClientRect();
    setVars({
      '--t': `${rect.top - box.top}px`,
      '--l': `${rect.left - box.left}px`,
      '--r': `${box.right - rect.right}px`,
      '--b': `${box.bottom - rect.bottom}px`,
    });
  }, [rect]);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    setSwap((s) => s + 1);
  }, [index]);

  // Bloque le scroll de la page tant que la fiche est ouverte.
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  const close = useCallback(() => {
    setClosing(true);
    setTimeout(onClose, 600);
  }, [onClose]);

  // Clavier : Échap ferme, les flèches passent d'un événement à l'autre.
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') onGo((index + 1) % count);
      if (e.key === 'ArrowLeft') onGo((index + count - 1) % count);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [close, onGo, index, count]);

  // Place le focus dans la fiche une fois qu'elle est visible.
  const closeRef = useRef(null);
  useEffect(() => {
    if (vars) closeRef.current?.focus();
  }, [vars]);

  const swapCls = swap % 2 ? 'swapB' : 'swapA';

  return (
    <div className={`gdetail-wrap${closing ? ' closing' : ''}`}>
      <div className="gdetail-backdrop" onClick={close} />
      <div
        ref={ref}
        className={`detail ${closing ? 'closing' : 'opening'}`}
        role="dialog"
        aria-modal="true"
        aria-label="Détail de l’événement"
        style={vars || { visibility: 'hidden' }}
      >
        <div className={`dphoto ${swapCls}`} key={`p${swap}`}>
          <div className="dphoto__in">
            <Img src={ev.image} alt={ev.alt} loading="eager" sizes="(max-width: 900px) 100vw, 740px" />
          </div>
        </div>
        <div className={`dinfo ${swapCls}`} key={`i${swap}`}>
          <div className="fi dinfo__top" style={{ '--i': 0 }}>
            <span className="eyebrow eyebrow--accent">{ev.cat}</span>
            <span className="dinfo__num">{String(index + 1).padStart(2, '0')} / {count}</span>
          </div>
          <h3 className="fi dinfo__title" style={{ '--i': 1 }}>[Nom de l’événement]</h3>
          <div className="fi stack-6" style={{ '--i': 2 }}>
            <div className="drow"><b>DATE</b><span>[Date]</span></div>
            <div className="drow"><b>LIEU</b><span>[Lieu]</span></div>
            <div className="drow"><b>INVITÉS</b><span>[Nombre d’invités]</span></div>
          </div>
          <p className="fi dinfo__text" style={{ '--i': 3 }}>
            [Description de l’événement : l’ambiance, le déroulé, les temps forts et ce qui l’a rendu unique.]
          </p>
          <div className="fi chips" style={{ '--i': 4 }}>
            {ev.services.map((s) => <span key={s} className="chip">{s}</span>)}
          </div>
          <div className="fi thumbs" style={{ '--i': 5 }}>
            {thumbsOf(index % GALLERY_EVENTS.length).map((t) => <Img key={t.image} src={t.image} alt="" sizes="120px" />)}
          </div>
          <div className="fi dinfo__foot" style={{ '--i': 6 }}>
            <a href={`/realisations/${ev.slug}`} className="btn btn--accent btn--sm">Voir l’étude de cas</a>
            <div className="dinfo__nav">
              <button type="button" className="round-btn" aria-label="Événement précédent" onClick={() => onGo((index + count - 1) % count)}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
              </button>
              <button type="button" className="round-btn" aria-label="Événement suivant" onClick={() => onGo((index + 1) % count)}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
              </button>
            </div>
          </div>
        </div>
        <button type="button" className="round-btn detail__close" aria-label="Fermer" onClick={close} ref={closeRef}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
        </button>
      </div>
    </div>
  );
}
