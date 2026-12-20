// Défilement fluide sur mesure : accélération et freinage en douceur, durée adaptée à la distance.
// S'interrompt dès que le visiteur reprend la main (molette, toucher, clavier).
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

let cancelCurrent: (() => void) | null = null;

export function smoothScrollTo(targetY: number) {
  cancelCurrent?.();
  const startY = window.scrollY;
  const distance = targetY - startY;
  if (!distance) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    window.scrollTo({ top: targetY, behavior: 'instant' });
    return;
  }
  // De 1,4 s pour une courte distance à 3,5 s pour toute la page.
  const duration = Math.min(3500, Math.max(1400, Math.abs(distance) * 0.4));
  const start = performance.now();
  let raf = 0;

  const stop = () => {
    cancelAnimationFrame(raf);
    ['wheel', 'touchstart', 'keydown'].forEach((type) => window.removeEventListener(type, stop));
    cancelCurrent = null;
  };
  ['wheel', 'touchstart', 'keydown'].forEach((type) => window.addEventListener(type, stop, { passive: true }));
  cancelCurrent = stop;

  const step = (now: number) => {
    const t = Math.min((now - start) / duration, 1);
    // « instant » : sinon le scroll-behavior: smooth du CSS lisserait chaque image.
    window.scrollTo({ top: startY + distance * easeInOut(t), behavior: 'instant' });
    if (t < 1) raf = requestAnimationFrame(step);
    else stop();
  };
  raf = requestAnimationFrame(step);
}
