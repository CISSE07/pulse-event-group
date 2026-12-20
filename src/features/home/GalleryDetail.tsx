import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { type GalleryEvent } from '@/data';
import Image from 'next/image';


// État de la fiche : quelle photo est ouverte, et depuis quel rectangle à l'écran elle s'ouvre.
type Detail = { index: number; count: number; rect: Pick<DOMRect, 'top' | 'left' | 'right' | 'bottom'> };

export function useGalleryDetail(count: number) {
  const [detail, setDetail] = useState<Detail | null>(null);
  const openAt = useCallback((index: number, el: HTMLElement) => {
    const r = el.getBoundingClientRect();
    setDetail({ index, rect: { top: r.top, left: r.left, right: r.right, bottom: r.bottom }, count });
  }, [count]);
  const close = useCallback(() => setDetail(null), []);
  const go = useCallback((index: number) => setDetail((d) => (d ? { ...d, index } : d)), []);
  return { detail, openAt, close, go };
}

export default function GalleryDetail({ gallery, detail, onClose, onGo }: { gallery: GalleryEvent[]; detail: Detail; onClose: () => void; onGo: (index: number) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [vars, setVars] = useState<React.CSSProperties | null>(null);
  const [closing, setClosing] = useState(false);
  const [swap, setSwap] = useState(0);
  const first = useRef(true);
  const { index, rect, count } = detail;
  const ev = gallery[index % gallery.length];

  // L'ouverture part du rectangle de la photo cliquée.
  useLayoutEffect(() => {
    if (!ref.current) return;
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
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') onGo((index + 1) % count);
      if (e.key === 'ArrowLeft') onGo((index + count - 1) % count);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [close, onGo, index, count]);

  // Place le focus dans la fiche une fois qu'elle est visible.
  const closeRef = useRef<HTMLButtonElement>(null);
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
        aria-label="Photo de la galerie"
        style={vars || { visibility: 'hidden' }}
      >
        <div className="lb">
          <div className={`lb__stage ${swapCls}`} key={`p${swap}`}>
            <Image width={1200} height={900} className="lb__img" src={ev.image} alt={ev.alt} loading="eager" sizes="(max-width: 900px) 100vw, 1200px" />
          </div>
          <button type="button" className="round-btn lb__arrow lb__arrow--prev" aria-label="Photo précédente" onClick={() => onGo((index + count - 1) % count)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
          </button>
          <button type="button" className="round-btn lb__arrow lb__arrow--next" aria-label="Photo suivante" onClick={() => onGo((index + 1) % count)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          </button>
          <div className="lb__bar">
            <span className="lb__count">{String(index + 1).padStart(2, '0')} / {count}</span>
            <div className="lb__thumbs">
              {Array.from({ length: Math.min(6, count - 1) }, (_, k) => (index + 1 + k) % count).map((i) => {
                const t = gallery[i % gallery.length];
                return (
                  <button key={i} type="button" className="lb__thumb" aria-label={`Voir la photo ${i + 1}`} onClick={() => onGo(i)}>
                    <Image width={96} height={64} src={t.image} alt="" sizes="120px" />
                  </button>
                );
              })}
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
