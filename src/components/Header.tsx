'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Logo from './Logo';
import SocialLinks from './SocialLinks';
import { CONTACT, NAV } from '@/data';

const idOf = (href: string) => href.split('#')[1];

// Section en cours : la dernière dont le haut a dépassé le tiers de l'écran.
function currentSection() {
  const line = window.scrollY + window.innerHeight * 0.35;
  let current = null;
  let best = -Infinity;
  NAV.forEach((item) => {
    const el = document.getElementById(idOf(item.href));
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    if (top <= line && top > best) {
      best = top;
      current = idOf(item.href);
    }
  });
  // Tout en bas de page, la dernière section est forcément la bonne.
  if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
    current = idOf(NAV[NAV.length - 1].href);
  }
  return current;
}

export default function Header() {
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const [dot, setDot] = useState<{ x: number } | null>(null);
  const navRef = useRef<HTMLElement>(null);
  const openRef = useRef(open);
  openRef.current = open;

  // Se cache quand on descend, réapparaît dès qu'on remonte ; suit la section en cours.
  useEffect(() => {
    let lastY = window.scrollY;
    let raf = 0;
    const update = () => {
      raf = 0;
      const y = window.scrollY;
      if (!openRef.current) {
        if (y < 80) setHidden(false);
        else if (y > lastY + 6) setHidden(true);
        else if (y < lastY - 6) setHidden(false);
      }
      lastY = y;
      setScrolled(y > 20);
      setActive(currentSection());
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
  }, []);

  // Place le point doré sous le lien de la section en cours.
  useLayoutEffect(() => {
    const place = () => {
      const link = navRef.current?.querySelector<HTMLElement>(`[data-id="${active}"]`);
      setDot(link && link.offsetParent ? { x: link.offsetLeft + link.offsetWidth / 2 } : null);
    };
    place();
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, [active]);

  // Menu mobile : bloque le scroll de la page et se ferme avec Échap.
  useEffect(() => {
    if (!open) return undefined;
    document.documentElement.classList.add('menu-open');
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => {
      document.documentElement.classList.remove('menu-open');
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const close = () => setOpen(false);
  const cls = ['header', hidden && !open && 'is-hidden', scrolled && 'is-scrolled', open && 'is-open'].filter(Boolean).join(' ');

  return (
    <header className={cls}>
      <a href="/" className="header__logo" aria-label="Pulse Event Group, accueil" onClick={close}>
        <Logo />
      </a>

      <nav className="header__nav" id="main-nav" ref={navRef} aria-label="Navigation principale">
        <div className="header__links">
          {NAV.map((item, i) => {
            const id = idOf(item.href);
            return (
              <a
                key={item.href}
                href={item.href}
                data-id={id}
                className={`header__link${active === id ? ' is-active' : ''}`}
                aria-current={active === id ? 'true' : undefined}
                style={{ '--i': i }}
                onClick={close}
              >
                {item.label}
              </a>
            );
          })}
          {dot && <span className="header__dot" style={{ transform: `translateX(${dot.x}px)` }} aria-hidden="true" />}
        </div>

        <div className="header__menu-foot">
          <a href="/#contact" className="btn btn--accent" onClick={close}>Demander un devis</a>
          <div className="header__menu-contact">
            <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
            {CONTACT.phones.map((p) => <a key={p} href={`tel:+33${p.replace(/\s/g, '').slice(1)}`}>{p}</a>)}
          </div>
          <SocialLinks className="header__menu-socials" />
        </div>
      </nav>

      <a href="/#contact" className="btn btn--outline header__cta">Demander un devis</a>

      <button
        type="button"
        className="header__burger"
        aria-label={open ? 'Fermer le menu' : 'Ouvrir le menu'}
        aria-expanded={open}
        aria-controls="main-nav"
        onClick={() => setOpen((o) => !o)}
      >
        <span /><span />
      </button>
    </header>
  );
}
