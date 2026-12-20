'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import HeroReel, { T, phase } from './HeroReel';
import GalleryDetail, { useGalleryDetail } from './GalleryDetail';
import { HERO_MOSAIC_CENTER, type GalleryEvent, type HeroSlide } from '@/data';
import { usePinEnabled, usePrefersReducedMotion } from '@/hooks';
import Image, { getImageProps } from 'next/image';

// Longueur du scroll pendant laquelle le hero reste épinglé (en hauteurs d'écran) :
// mosaïque, puis spirale de la galerie pilotée par le scroll.
const PIN_SCREENS = 4;
// Avancement auquel mène le lien « Réalisations » : la spirale est formée.
const GALLERY_AT = 0.6;
const slideProps = { width: 880, height: 1080, sizes: '(max-width: 900px) 260px, 440px' };
const DESIGN = { w: 1460, h: 700 };

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// Avancement (0 → 1) du scroll dans la zone épinglée.
function useScrollProgress(ref: React.RefObject<HTMLDivElement | null>, enabled: boolean) {
  const [p, setP] = useState(0);
  useEffect(() => {
    if (!enabled) {
      setP(0);
      return undefined;
    }
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const distance = r.height - window.innerHeight;
      setP(distance > 0 ? clamp(-r.top / distance) : 0);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [ref, enabled]);
  return p;
}

export default function Hero({ slides, gallery }: { slides: HeroSlide[]; gallery: GalleryEvent[] }) {
  const [idx, setIdx] = useState(0);
  const [cycle, setCycle] = useState(0);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [geo, setGeo] = useState<{ k: number; cx: number; cy: number; stageX: number; stageY: number; objW: number } | null>(null);
  const reduce = usePrefersReducedMotion();
  const pinned = usePinEnabled();
  const pinRef = useRef<HTMLDivElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const objRef = useRef<HTMLDivElement>(null);
  const p = useScrollProgress(pinRef, pinned);
  const { detail, openAt, close, go } = useGalleryDetail(gallery.length);

  useEffect(() => {
    if (reduce || slides.length < 2) return undefined;
    const t = setInterval(() => {
      setIdx((i: number) => (i + 1) % slides.length);
      setCycle((c) => c + 1);
    }, 4800);
    return () => clearInterval(t);
  }, [reduce, cycle, slides.length]);

  // Précharge les images suivantes pour éviter un flash au changement.
  useEffect(() => {
    slides.forEach((s) => {
      const { props } = getImageProps({ ...slideProps, src: s.image, alt: s.alt });
      const img = new window.Image();
      img.sizes = slideProps.sizes;
      img.srcset = props.srcSet ?? '';
      img.src = props.src;
    });
  }, [slides]);

  // Mesure la position d'origine du cadre (sans transformation) pour le ramener au centre.
  useLayoutEffect(() => {
    if (!pinned) return undefined;
    const measure = () => {
      const sticky = stickyRef.current;
      const stage = stageRef.current;
      const obj = objRef.current;
      if (!sticky || !stage || !obj) return;
      const header = document.querySelector<HTMLElement>('.header');
      const top = header ? header.offsetHeight : 0;
      const W = sticky.clientWidth;
      const H = sticky.clientHeight;
      const k = Math.min(W / DESIGN.w, (H - top) / DESIGN.h, 1.2);
      setGeo({
        k,
        cx: W / 2,
        cy: top + (H - top) / 2,
        stageX: stage.offsetLeft + stage.offsetWidth / 2,
        stageY: stage.offsetTop + stage.offsetHeight / 2,
        objW: obj.offsetWidth,
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (stickyRef.current) ro.observe(stickyRef.current);
    return () => ro.disconnect();
  }, [pinned]);

  const pick = (i: number) => {
    setIdx(i);
    setCycle((c) => c + 1);
  };

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (p > 0.01) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    setTilt({ ry: Math.round(x * 280) / 10, rx: Math.round(-y * 200) / 10 });
  };

  // Chorégraphie : le texte s'efface, le cadre rejoint le centre, la mosaïque se forme,
  // puis le cadre s'efface et les photos s'enroulent en spirale (voir HeroReel).
  const out = phase(p, T.copyOut);
  const move = phase(p, T.frameIn);
  const frameOut = phase(p, T.frameOut);
  const active = pinned && geo;

  const stageStyle: React.CSSProperties | undefined = active
    ? {
        transform: `translate(${(geo.cx - geo.stageX) * move}px, ${(geo.cy - geo.stageY) * move}px) scale(${lerp(1, (HERO_MOSAIC_CENTER.w * geo.k) / geo.objW, move) * (1 - 0.4 * frameOut)})`,
        opacity: 1 - frameOut,
        visibility: frameOut >= 1 ? 'hidden' : undefined,
      }
    : undefined;
  const tiltNow = p > 0.01 ? { rx: 0, ry: 0 } : tilt;
  const slide = slides[idx] ?? slides[0];

  return (
    <div
      ref={pinRef}
      className={`pin${pinned ? ' pin--on' : ''}`}
      style={pinned ? { height: `${(1 + PIN_SCREENS) * 100}vh` } : undefined}
    >
      <div ref={stickyRef} className="pin__sticky dark-top">
        <section className="hero">
          <div
            className="hero__copy"
            style={active ? { opacity: 1 - out, transform: `translateX(${-80 * out}px)`, visibility: out >= 1 ? 'hidden' : undefined } : undefined}
          >
            <div className="eyebrow eyebrow--accent">PHOTOBOOTH ÉVÉNEMENTIEL</div>
            <h1 className="hero__title">
              Des événements qui font <em>vibrer</em>.
            </h1>
            <p className="lead lead--light hero__lead">
              Mariages, anniversaires, soirées d’entreprise : notre borne photo et notre équipe transforment chaque invité en star de la soirée, avec des photos imprimées sur place.
            </p>
            <div className="hero__ctas">
              <a href="#contact" className="btn btn--accent">Demander un devis</a>
              <a href="#realisations" className="link link--light">Voir nos réalisations</a>
            </div>
          </div>

          <div
            ref={stageRef}
            className="stage"
            onMouseMove={onMove}
            onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
            style={stageStyle}
          >
            <div className="stage__ground" style={active ? { opacity: 1 - out } : undefined} />
            <div className="stage__float">
              <div ref={objRef} className="stage__obj" style={{ transform: `rotateX(${tiltNow.rx}deg) rotateY(${tiltNow.ry}deg)` }}>
                <div className="plane plane--back" />
                <div className="plane plane--mid" />
                <div className="plane plane--photo scan" key={cycle}>
                  <div className="plane__dots" />
                  <div className="plane__reveal">
                    {slide.video ? (
                      <video
                        src={slide.video}
                        poster={slide.image}
                        className="plane__img"
                        autoPlay
                        muted
                        loop
                        playsInline
                        aria-label={slide.alt}
                      />
                    ) : (
                      <Image src={slide.image} alt={slide.alt} className="plane__img" {...slideProps} loading="eager" />
                    )}
                  </div>
                  <div className="plane__scanline" />
                </div>
                <div className="plane plane--hud" aria-hidden="true">
                  <div className="corner corner--tl" />
                  <div className="corner corner--tr" />
                  <div className="corner corner--bl" />
                  <div className="corner corner--br" />
                  <div className="tag" style={{ top: 20, left: 20 }}>SCAN {slide.num}</div>
                  <div className="tag" style={{ bottom: 20, left: 20 }}>{slide.cat}</div>
                  <div className="tag" style={{ top: 20, right: 20 }}>{slide.num} / {String(slides.length).padStart(2,'0')}</div>
                </div>
              </div>
            </div>
            <div className="stage__dots" style={active ? { opacity: 1 - out, visibility: out >= 1 ? 'hidden' : undefined } : undefined}>
              {slides.map((s, i) => (
                <button
                  key={s.num}
                  type="button"
                  className={`dot-btn${i === idx ? ' is-active' : ''}`}
                  aria-label={`Afficher la photo ${s.num}`}
                  aria-pressed={i === idx}
                  onClick={() => pick(i)}
                >
                  {s.num}
                </button>
              ))}
            </div>
          </div>
        </section>

        {active && <HeroReel gallery={gallery} p={p} geo={geo} onOpen={openAt} />}
      </div>
      {pinned && <div id="realisations" className="pin__anchor" style={{ top: `${GALLERY_AT * PIN_SCREENS * 100}vh` }} />}
      {detail && <GalleryDetail gallery={gallery} detail={detail} onClose={close} onGo={go} />}
    </div>
  );
}
