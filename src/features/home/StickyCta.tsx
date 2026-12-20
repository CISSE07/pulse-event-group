'use client';

import { useEffect, useState } from 'react';

// Bouton « Demander un devis » toujours visible en bas de l'écran sur mobile,
// masqué en haut de page, au niveau du formulaire et dans le footer.
export default function StickyCta() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const targets = [document.getElementById('contact'), document.querySelector('.footer')].filter((el) => el !== null);
    const visible = new Set();
    const update = () => setShow(window.scrollY > window.innerHeight * 0.8 && visible.size === 0);
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? visible.add(e.target) : visible.delete(e.target)));
      update();
    });
    targets.forEach((t) => io.observe(t));
    window.addEventListener('scroll', update, { passive: true });
    update();
    return () => {
      io.disconnect();
      window.removeEventListener('scroll', update);
    };
  }, []);
  return (
    <a href="#contact" className={`sticky-cta${show ? ' is-on' : ''}`} tabIndex={show ? 0 : -1} aria-hidden={!show}>
      Demander un devis
    </a>
  );
}
