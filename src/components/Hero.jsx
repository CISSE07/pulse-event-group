import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import HeroReel, { REEL_COUNT, T, phase } from './HeroReel.jsx';
import GalleryDetail, { useGalleryDetail } from './GalleryDetail.jsx';
import { HERO_MOSAIC_CENTER, HERO_SLIDES } from '../data.js';
import { usePinEnabled, usePrefersReducedMotion } from '../hooks.js';
import Img, { imageUrl } from './Img.jsx';

// Longueur du scroll pendant laquelle le hero reste épinglé (en hauteurs d'écran) :
// mosaïque, puis spirale de la galerie pilotée par le scroll.
const PIN_SCREENS = 4;
// Avancement auquel mène le lien « Réalisations » : la spirale est formée.
const GALLERY_AT = 0.6;
const DESIGN = { w: 1460, h: 700 };

const clamp = (v) => Math.min(1, Math.max(0, v));
const lerp = (a, b, t) => a + (b - a) * t;

// Avancement (0 → 1) du scroll dans la zone épinglée.
function useScrollProgress(ref, enabled) {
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

export default function Hero() {
  const [idx, setIdx] = useState(0);
  const [cycle, setCycle] = useState(0);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [geo, setGeo] = useState(null);
  const reduce = usePrefersReducedMotion();
  const pinned = usePinEnabled();
  const pinRef = useRef(null);
  const stickyRef = useRef(null);
  const stageRef = useRef(null);
  const objRef = useRef(null);
  const p = useScrollProgress(pinRef, pinned);
  const { detail, openAt, close, go } = useGalleryDetail(REEL_COUNT);

  useEffect(() => {
    if (reduce) return undefined;
    const t = setInterval(() => {
      setIdx((i) => (i + 1) % HERO_SLIDES.length);
      setCycle((c) => c + 1);
    }, 4800);
    return () => clearInterval(t);
  }, [reduce, cycle]);

  // Précharge les images suivantes pour éviter un flash au changement.
  useEffect(() => {
    HERO_SLIDES.forEach((s) => {
      const img = new Image();
      img.src = imageUrl(s.image, 960);
    });
  }, []);

  // Mesure la position d'origine du cadre (sans transformation) pour le ramener au centre.
  useLayoutEffect(() => {
    if (!pinned) return undefined;
    const measure = () => {
      const sticky = stickyRef.current;
      const stage = stageRef.current;
      const obj = objRef.current;
      if (!sticky || !stage || !obj) return;
      const header = document.querySelector('.header');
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
    ro.observe(stickyRef.current);
    return () => ro.disconnect();
  }, [pinned]);

  const pick = (i) => {
    setIdx(i);
    setCycle((c) => c + 1);
  };

  const onMove = (e) => {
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

  const stageStyle = active
    ? {
        transform: `translate(${(geo.cx - geo.stageX) * move}px, ${(geo.cy - geo.stageY) * move}px) scale(${lerp(1, (HERO_MOSAIC_CENTER.w * geo.k) / geo.objW, move) * (1 - 0.4 * frameOut)})`,
        opacity: 1 - frameOut,
        visibility: frameOut >= 1 ? 'hidden' : undefined,
      }
    : undefined;
  const tiltNow = p > 0.01 ? { rx: 0, ry: 0 } : tilt;
  const slide = HERO_SLIDES[idx];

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
                        poster={imageUrl(slide.image)}
                        className="plane__img"
                        autoPlay
                        muted
                        loop
                        playsInline
                        aria-label={slide.alt}
                      />
                    ) : (
                      <Img src={slide.image} alt={slide.alt} className="plane__img" width="880" height="1080" loading="eager" sizes="(max-width: 900px) 260px, 440px" />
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
                  <div className="tag" style={{ top: 20, right: 20 }}>{slide.num} / 0{HERO_SLIDES.length}</div>
                </div>
              </div>
            </div>
            <div className="stage__dots" style={active ? { opacity: 1 - out, visibility: out >= 1 ? 'hidden' : undefined } : undefined}>
              {HERO_SLIDES.map((s, i) => (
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

        {active && <HeroReel p={p} geo={geo} onOpen={openAt} />}
      </div>
      {pinned && <div id="realisations" className="pin__anchor" style={{ top: `${GALLERY_AT * PIN_SCREENS * 100}vh` }} />}
      {detail && <GalleryDetail detail={detail} onClose={close} onGo={go} />}
    </div>
  );
}
