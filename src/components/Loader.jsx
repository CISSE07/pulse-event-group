import { useEffect, useState } from 'react';
import Logo from './Logo.jsx';
import { PULSE_PATH } from './PulseLine.jsx';

const KEY = 'pulse-intro-vu';

function shouldShow() {
  try {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    return !sessionStorage.getItem(KEY);
  } catch {
    return false;
  }
}

// Écran d'ouverture : le logo, puis une ligne de pouls qui bat avant de dévoiler le site.
// Affiché une seule fois par visite.
export default function Loader() {
  const [state, setState] = useState(() => (shouldShow() ? 'beat' : 'done'));

  useEffect(() => {
    if (state === 'done') return undefined;
    try {
      sessionStorage.setItem(KEY, '1');
    } catch {
      // stockage indisponible : l'intro se rejouera, sans gravité
    }
    document.documentElement.classList.add('is-loading');
    const t1 = setTimeout(() => setState('leave'), 1900);
    const t2 = setTimeout(() => {
      setState('done');
      document.documentElement.classList.remove('is-loading');
    }, 2700);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      document.documentElement.classList.remove('is-loading');
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (state === 'done') return null;
  return (
    <div className={`loader loader--${state}`} aria-hidden="true">
      <div className="loader__inner">
        <Logo size="lg" />
        <svg className="loader__pulse" width="320" height="64" viewBox="0 0 200 40" fill="none">
          <path d={PULSE_PATH} pathLength="1" />
        </svg>
      </div>
    </div>
  );
}
