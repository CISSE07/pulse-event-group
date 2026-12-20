'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import Logo from '@/components/Logo';
import { PULSE_PATH } from '@/components/PulseLine';

const KEY = 'pulse-intro-vu';

// Durées des étapes de l'entrée (ms).
const INTRO = 950; // le logo apparaît lettre par lettre, puis la ligne se dessine
const FLAT = 450; // la ligne devient plate et s'étire
const OPEN = 1400; // l'écran se fend puis s'ouvre en deux (1,3 s), le logo vole vers le header
const LANDING = 1180; // le logo a atterri (départ à 300 ms, vol de 850 ms) : relais avec celui du header

// Mouvement de l'étincelle, en « passages » de la ligne par seconde.
const IDLE_SPEED = 1 / 1.6; // en attente : un passage toutes les 1,6 s
const RACE_SPEED = 1 / 0.3; // à la fin de l'accélération : un passage toutes les 0,3 s
const RACE_TIME = 0.6; // durée de l'accélération (s)
const SPIKE = 0.49; // position du pic sur la ligne (0 = début, 1 = fin)
const GOLD = '#B8955A';

function shouldShow() {
  try {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    return !sessionStorage.getItem(KEY);
  } catch {
    return false;
  }
}

// Écran d'entrée, sans clic : le logo apparaît, la ligne de pouls se dessine puis s'accélère,
// devient plate et l'écran s'ouvre en deux le long de cette ligne pour dévoiler le site.
// Affiché une seule fois par visite.
export default function Loader() {
  const [visible, setVisible] = useState(false);
  useLayoutEffect(() => {
    setVisible(shouldShow());
    const id = window.location.hash.slice(1);
    if (!id) return;
    const frame = requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView());
    return () => cancelAnimationFrame(frame);
  }, []);
  return visible ? <Intro /> : null;
}

function Intro() {
  // intro → race → flat → open → done
  const [state, setState] = useState('intro');
  const [ready, setReady] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const behindRef = useRef<HTMLElement[]>([]);
  const svgRef = useRef<SVGSVGElement>(null);
  const traceRef = useRef<SVGPathElement>(null);
  const sparkRef = useRef<SVGPathElement>(null);
  const flyXRef = useRef<HTMLDivElement>(null);
  const flyYRef = useRef<HTMLDivElement>(null);
  // Position de l'étincelle (nombre de passages effectués) et début de l'accélération.
  const motion = useRef<{ phase: number; raceStart: number | null }>({ phase: 0, raceStart: null });
  const later = (fn: () => void, ms: number) => timers.current.push(setTimeout(fn, ms));

  // Bloque le scroll et rend le site inaccessible au clavier tant qu'on n'est pas entré.
  useEffect(() => {
    if (state === 'done') return undefined;
    const html = document.documentElement;
    html.classList.add('is-loading');
    const behind = [...(rootRef.current?.parentElement?.children || [])].filter((el): el is HTMLElement => el instanceof HTMLElement && el !== rootRef.current);
    behind.forEach((el) => (el.inert = true));
    behindRef.current = behind;
    // On attend les polices (au plus 1,5 s) pour que le logo ne change pas de forme en cours d'animation.
    let cancelled = false;
    const fonts = document.fonts?.ready ?? Promise.resolve();
    Promise.race([fonts, new Promise((r) => setTimeout(r, 1500))]).then(() => {
      if (cancelled) return;
      setReady(true);
      later(() => start(), INTRO);
    });
    const t = timers.current;
    return () => {
      cancelled = true;
      t.forEach(clearTimeout);
      html.classList.remove('is-loading', 'is-entering', 'logo-flying');
      behind.forEach((el) => (el.inert = false));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Lance l'accélération du pouls (appelé automatiquement à la fin de l'apparition du logo).
  const start = () => {
    try {
      sessionStorage.setItem(KEY, '1');
    } catch {
      // stockage indisponible : l'entrée se rejouera, sans gravité
    }
    motion.current.raceStart = performance.now();
    setState((st) => (st === 'intro' ? 'race' : st));
  };

  // Fin de l'accélération (l'étincelle vient de sortir) : la ligne devient plate, puis l'écran s'ouvre.
  const finishRace = useCallback(() => {
    setState('flat');
    later(() => {
      setState('open');
      document.documentElement.classList.add('is-entering', 'logo-flying');
    }, FLAT);
    later(() => document.documentElement.classList.remove('logo-flying'), FLAT + LANDING);
    later(() => setState('done'), FLAT + OPEN);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Animation image par image de l'étincelle : vitesse constante en attente, puis accélération
  // continue au clic, sans aucun saut. Le pic grandit et brille quand l'étincelle passe dessus.
  useEffect(() => {
    if (state !== 'race') return undefined;
    const m = motion.current;
    const svg = svgRef.current;
    const trace = traceRef.current;
    const spark = sparkRef.current;
    if (!svg || !trace || !spark) return;
    let last = performance.now();
    let raf = requestAnimationFrame(function loop(now) {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      let speed = IDLE_SPEED;
      let energy = 0.35;
      let over = false;
      if (m.raceStart !== null) {
        const k = Math.min((now - m.raceStart) / 1000 / RACE_TIME, 1);
        const eased = k * k * (3 - 2 * k); // départ et arrivée en douceur
        speed = IDLE_SPEED + (RACE_SPEED - IDLE_SPEED) * eased;
        energy = 0.35 + 0.65 * eased;
        over = k >= 1;
      }
      const before = m.phase % 1;
      m.phase += speed * dt;
      const pos = m.phase % 1;
      // Accélération terminée : on attend que l'étincelle sorte de la ligne pour enchaîner.
      if (over && pos < before) {
        spark.style.strokeDashoffset = '-1';
        svg.style.transform = '';
        trace.style.opacity = '';
        trace.style.filter = '';
        finishRace();
        return;
      }
      spark.style.strokeDashoffset = (0.16 - pos * 1.16).toFixed(4);
      const beat = Math.exp(-(((pos - SPIKE) / 0.08) ** 2));
      svg.style.transform = `translate(-50%, -50%) scaleY(${(1 + beat * energy * 0.5).toFixed(3)})`;
      trace.style.opacity = (0.45 + beat * 0.55 * Math.max(energy, 0.6)).toFixed(3);
      const glow = beat * energy;
      trace.style.filter = glow > 0.03 ? `drop-shadow(0 0 ${(8 * glow).toFixed(1)}px ${GOLD}) drop-shadow(0 0 ${(18 * glow).toFixed(1)}px ${GOLD})` : 'none';
      raf = requestAnimationFrame(loop);
    });
    return () => cancelAnimationFrame(raf);
  }, [state, finishRace]);

  // À l'ouverture, le logo glisse en courbe jusqu'à sa place dans le header, en rétrécissant :
  // un déplacement horizontal et un vertical aux rythmes différents dessinent un arc.
  useLayoutEffect(() => {
    if (state !== 'open') return;
    const flyY = flyYRef.current;
    const from = flyY?.getBoundingClientRect();
    const fromName = flyY?.querySelector('.logo__name')?.getBoundingClientRect();
    const toName = document.querySelector('.header__logo .logo__name')?.getBoundingClientRect();
    if (!flyXRef.current || !flyY || !from || !fromName || !toName || !fromName.width) return;
    const scale = toName.width / fromName.width;
    const dx = toName.left - from.left - (fromName.left - from.left) * scale;
    const dy = toName.top - from.top - (fromName.top - from.top) * scale;
    flyXRef.current.style.transform = `translateX(${dx.toFixed(1)}px)`;
    flyY.style.transform = `translateY(${dy.toFixed(1)}px) scale(${scale.toFixed(4)})`;
  }, [state]);

  // Une fois l'écran ouvert : le site redevient utilisable, puis l'animation d'arrivée s'arrête.
  useEffect(() => {
    if (state !== 'done') return undefined;
    const html = document.documentElement;
    html.classList.remove('is-loading');
    behindRef.current.forEach((el) => (el.inert = false));
    behindRef.current = [];
    const t = setTimeout(() => html.classList.remove('is-entering'), 600);
    return () => clearTimeout(t);
  }, [state]);

  if (state === 'done') return null;
  return (
    <div
      ref={rootRef}
      className={`loader loader--${state}${ready ? ' is-ready' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label="Bienvenue chez Pulse Event Group"
    >
      <div className="loader__half loader__half--top" />
      <div className="loader__half loader__half--bottom" />

      <div className="loader__top">
        <div ref={flyXRef} className="loader__fly-x">
          <div ref={flyYRef} className="loader__fly-y">
            <Logo size="lg" split />
          </div>
        </div>
      </div>

      <div className="loader__line">
        <svg ref={svgRef} className="loader__pulse" viewBox="0 0 200 40" fill="none" aria-hidden="true">
          <path ref={traceRef} className="loader__trace" d={PULSE_PATH} pathLength="1" />
          <path ref={sparkRef} className="loader__spark" d={PULSE_PATH} pathLength="1" />
        </svg>
        <span className="loader__flat" aria-hidden="true" />
      </div>
    </div>
  );
}
