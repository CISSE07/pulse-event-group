import { useEffect, useRef } from 'react';
import SocialLinks from './SocialLinks.jsx';
import { LEGAL_ORDER, LEGAL_PAGES } from '../legal.js';
import { PULSE_PATH } from './PulseLine.jsx';
import { smoothScrollTo } from '../scroll.js';

const clamp = (v) => Math.min(1, Math.max(0, v));

// Le mot « PULSE » se remplit d'or pendant les derniers centimètres de scroll,
// puis bat une fois arrivé tout en bas : le site se termine comme il commence.
function useMarkFill(ref) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      el.style.setProperty('--fill', '1');
      return undefined;
    }
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const fill = clamp((window.innerHeight - r.top) / (r.height * 0.95));
      el.style.setProperty('--fill', fill.toFixed(3));
      if (fill >= 1) el.classList.add('is-full');
      else if (fill < 0.9) el.classList.remove('is-full');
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
  }, [ref]);
}

export default function Footer() {
  const markRef = useRef(null);
  useMarkFill(markRef);
  const toTop = () => smoothScrollTo(0);

  return (
    <footer className="footer">
      <div className="footer__bar">
        <span className="footer__copy">© {new Date().getFullYear()} Pulse Event Group</span>
        <nav className="footer__legal" aria-label="Informations légales">
          {LEGAL_ORDER.map((k) => <a key={k} href={`/${k}`}>{LEGAL_PAGES[k].short}</a>)}
        </nav>
        <SocialLinks />
        <button type="button" className="footer__totop" onClick={toTop}>
          <svg width="64" height="13" viewBox="0 0 200 40" fill="none" aria-hidden="true">
            <path d={PULSE_PATH} pathLength="1" />
          </svg>
          Haut de page
        </button>
      </div>

      <div ref={markRef} className="footer__mark" aria-hidden="true">
        <span className="footer__mark-outline">PULSE</span>
        <span className="footer__mark-fill">PULSE</span>
      </div>
    </footer>
  );
}
