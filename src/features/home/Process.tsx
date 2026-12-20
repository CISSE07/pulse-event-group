'use client';

import { useEffect, useRef, useState } from 'react';
import PulseLine from '@/components/PulseLine';
import { PROCESS } from '@/data';
import { usePinEnabled } from '@/hooks';

const clamp = (v: number) => Math.min(1, Math.max(0, v));

// Tracé de la ligne de pouls : un battement au début de chaque étape (viewBox 1000 × 40).
const STARTS = PROCESS.map((_, i) => (i * 1000) / PROCESS.length);
const TRACK = 'M0 20' + STARTS.map((x) => ` H${x + 4} L${x + 12} 20 L${x + 18} 4 L${x + 28} 36 L${x + 35} 12 L${x + 40} 20`).join('') + ' H1000';

// Longueur du scroll pendant laquelle la section reste bloquée (en hauteurs d'écran, ordinateur).
const PIN_SCREENS = 1.4;

// Avancement (0 → 1). Section bloquée : de son arrivée en haut de l'écran à la fin du blocage.
// Sinon (mobile) : de l'arrivée des étapes à 80 % de l'écran jusqu'à leur passage à 55 %.
function useStepsProgress(pinRef: React.RefObject<HTMLDivElement | null>, flowRef: React.RefObject<HTMLDivElement | null>, pinned: boolean) {
  const [p, setP] = useState(0);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setP(1);
      return undefined;
    }
    let raf = 0;
    const update = () => {
      raf = 0;
      const vh = window.innerHeight;
      if (pinned) {
        const r = pinRef.current?.getBoundingClientRect();
        // La ligne est complète à 85 % du blocage : le reste, tout reste allumé avant de repartir.
        if (r) setP(clamp(-r.top / (r.height - vh) / 0.85));
        return;
      }
      const r = flowRef.current?.getBoundingClientRect();
      if (!r) return;
      const start = vh * 0.8;
      const end = vh * 0.55;
      setP(clamp((start - r.top) / (start - end + r.height)));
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
  }, [pinRef, flowRef, pinned]);
  return p;
}

// « Comment on travaille » : la ligne de pouls suit le scroll et allume chaque étape quand elle l'atteint.
export default function Process() {
  const pinned = usePinEnabled();
  const pinRef = useRef<HTMLDivElement>(null);
  const ref = useRef<HTMLDivElement>(null);
  const p = useStepsProgress(pinRef, ref, pinned);
  const n = PROCESS.length;

  return (
    <div ref={pinRef} className={`process-pin${pinned ? ' is-pinned' : ''}`} style={pinned ? { height: `${(1 + PIN_SCREENS) * 100}vh` } : undefined}>
    <section id="methode" className="section process">
      <div className="process__head">
        <div className="eyebrow eyebrow--accent">COMMENT ON TRAVAILLE</div>
        <h2 className="h2">De votre demande au jour J.</h2>
        <PulseLine width={160} />
      </div>
      <div ref={ref} className="process__flow" style={{ '--p': p.toFixed(4) }}>
        <svg className="process__track" viewBox="0 0 1000 40" preserveAspectRatio="none" fill="none" aria-hidden="true">
          <path className="process__track-bg" d={TRACK} />
          <path className="process__track-line" d={TRACK} pathLength="1" style={{ strokeDashoffset: 1 - p }} />
        </svg>
        <span className="process__rail" aria-hidden="true"><span style={{ transform: `scaleY(${p})` }} /></span>
        <ol className="process__steps">
          {PROCESS.map((step, i) => {
            const on = p >= i / n + 0.02 || p >= 1;
            return (
              <li key={step.title} className={`process__step${on ? ' is-on' : ''}`}>
                <span className="process__dot" aria-hidden="true" />
                <span className="process__num">{String(i + 1).padStart(2, '0')}</span>
                <h3 className="process__title">{step.title}</h3>
                <p className="process__text">{step.text}</p>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
    </div>
  );
}
