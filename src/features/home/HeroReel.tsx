import { type GalleryEvent, HERO_MOSAIC } from '@/data';
import Image from 'next/image';

// Nombre de photos dans la spirale (les événements se répètent).
export const REEL_COUNT = 21;

// Repères de la chorégraphie, en avancement du scroll (0 → 1).
export const T = {
  copyOut: [0, 0.1], // le texte du hero s'efface
  frameIn: [0.02, 0.14], // le cadre rejoint le centre
  mosaic: 0.06, // première photo de la mosaïque
  mosaicStep: 0.02,
  mosaicFlight: 0.14,
  mosaicTitle: [0.22, 0.08],
  mosaicTitleOut: [0.4, 0.06],
  frameOut: [0.38, 0.08], // le cadre s'efface quand la spirale se forme
  morph: 0.4, // les photos rejoignent la spirale
  morphStep: 0.006,
  morphFlight: 0.14,
  spin: [0.5, 0.48], // le scroll fait tourner la spirale
  galleryTitle: [0.5, 0.08],
};

const SPIRAL = { radius: 330, rise: 25, card: 165, turn: 34 };

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const phase = (p: number, [start, length]: number[]) => ease(clamp((p - start) / length));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const norm = (deg: number) => ((((deg % 360) + 540) % 360) - 180);



function spiralPose(i: number, spin: number, k: number) {
  const th = spin + i * SPIRAL.turn;
  const rad = (th * Math.PI) / 180;
  const c = Math.cos(rad);
  return {
    x: SPIRAL.radius * k * Math.sin(rad),
    y: (i - (REEL_COUNT - 1) / 2) * SPIRAL.rise * k,
    z: SPIRAL.radius * k * c,
    ry: norm(th),
    rz: 0,
    w: SPIRAL.card * k,
    h: SPIRAL.card * k,
    op: 0.3 + 0.7 * (0.5 + 0.5 * c),
  };
}

function mosaicPose(i: number, p: number, k: number, spiral: ReturnType<typeof spiralPose>) {
  const slot = HERO_MOSAIC[i];
  if (!slot) {
    // Les photos absentes de la mosaïque arrivent du fond, directement dans la spirale.
    return { ...spiral, z: spiral.z - 1600, op: 0 };
  }
  const t = ease(clamp((p - (T.mosaic + i * T.mosaicStep)) / T.mosaicFlight));
  const spread = lerp(1.7, 1, t);
  return {
    x: slot.x * k * spread,
    y: slot.y * k * spread,
    z: -1400 * (1 - t),
    ry: 0,
    rz: (i % 2 ? 1 : -1) * (8 + (i % 3) * 4) * (1 - t),
    w: slot.w * k,
    h: slot.h * k,
    op: t,
  };
}

export default function HeroReel({ gallery, p, geo, onOpen }: { gallery: GalleryEvent[]; p: number; geo: { k: number; cx: number; cy: number }; onOpen: (index: number, element: HTMLElement) => void }) {
  const k = geo.k;
  const spinT = clamp((p - T.spin[0]) / T.spin[1]);
  const spin = -60 + 330 * spinT * spinT * (3 - 2 * spinT);
  const lift = lerp(40, -40, spinT) * k;
  const mosaicTitle = phase(p, T.mosaicTitle) * (1 - phase(p, T.mosaicTitleOut));
  const galleryTitle = phase(p, T.galleryTitle);

  return (
    <div className="reel" style={{ perspectiveOrigin: `${geo.cx}px ${geo.cy}px` }}>
      <div className="reel__ring" style={{ left: geo.cx, top: geo.cy }}>
        {Array.from({ length: REEL_COUNT }, (_, i) => {
          const item = gallery[i % gallery.length];
          const m = ease(clamp((p - (T.morph + i * T.morphStep)) / T.morphFlight));
          const s = spiralPose(i, spin, k);
          const a = mosaicPose(i, p, k, s);
          const pose = {
            x: lerp(a.x, s.x, m),
            y: lerp(a.y, s.y + lift, m),
            z: lerp(a.z, s.z, m),
            ry: s.ry * m,
            rz: a.rz * (1 - m),
            w: lerp(a.w, s.w, m),
            h: lerp(a.h, s.h, m),
            op: lerp(a.op, s.op, m),
          };
          const visible = pose.op > 0.02;
          const clickable = pose.op > 0.6 && (m === 0 || m === 1);
          return (
            <button
              key={i}
              type="button"
              className="reel__card"
              aria-label={`Voir le détail : ${item.alt}`}
              tabIndex={clickable ? 0 : -1}
              onClick={(e) => onOpen(i % gallery.length, e.currentTarget)}
              style={{
                width: pose.w,
                height: pose.h,
                marginLeft: -pose.w / 2,
                marginTop: -pose.h / 2,
                opacity: pose.op,
                visibility: visible ? undefined : 'hidden',
                pointerEvents: clickable ? 'auto' : 'none',
                transform: `translate3d(${pose.x.toFixed(1)}px, ${pose.y.toFixed(1)}px, ${pose.z.toFixed(1)}px) rotateY(${pose.ry.toFixed(2)}deg) rotateZ(${pose.rz.toFixed(2)}deg)`,
                '--gray': m.toFixed(3),
              }}
            >
              <Image fill src={item.image} alt="" loading={i < HERO_MOSAIC.length ? 'eager' : 'lazy'} sizes="(max-width: 1440px) 280px, 340px" />
            </button>
          );
        })}
      </div>

      <div
        className="reel__title reel__title--center"
        style={{ top: geo.cy - 300 * k, left: geo.cx, opacity: mosaicTitle, transform: `translate(-50%, calc(-50% + ${24 * (1 - mosaicTitle)}px))` }}
        aria-hidden={mosaicTitle < 0.5}
      >
        <span className="eyebrow eyebrow--accent">PORTFOLIO</span>
        <h2 style={{ fontSize: 52 * k }}>
          <a
            href="#realisations"
            className="reel__link"
            tabIndex={mosaicTitle > 0.9 ? 0 : -1}
            style={{ pointerEvents: mosaicTitle > 0.9 ? 'auto' : 'none' }}
          >
            Nos réalisations
          </a>
        </h2>
      </div>

      <div
        className="reel__title reel__title--side"
        style={{ top: geo.cy, left: geo.cx - 660 * k, width: 290 * k, opacity: galleryTitle, transform: `translate(${-30 * (1 - galleryTitle)}px, -50%)` }}
        aria-hidden={galleryTitle < 0.5}
      >
        <span className="eyebrow eyebrow--accent">PORTFOLIO</span>
        <h2 style={{ fontSize: 64 * k }}>Galerie</h2>
        <p className="lead lead--light">{gallery.length} photo{gallery.length > 1 ? 's' : ''}. Faites défiler pour tourner, cliquez sur une photo pour la découvrir.</p>
      </div>
    </div>
  );
}
