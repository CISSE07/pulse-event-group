'use client';

import { useInView } from '@/hooks';

// Tracé d'un battement de cœur : la signature visuelle de Pulse.
export const PULSE_PATH = 'M0 20 H70 L80 20 L88 4 L98 36 L106 12 L112 20 H200';

// Ligne de pouls dorée qui se dessine quand elle entre dans l'écran, puis bat doucement.
export default function PulseLine({ width = 200, className = '' }) {
  const [ref, inView] = useInView<SVGSVGElement>(0.6);
  return (
    <svg
      ref={ref}
      className={`pulse-line${inView ? ' is-on' : ''} ${className}`}
      width={width}
      height={(width / 200) * 40}
      viewBox="0 0 200 40"
      fill="none"
      aria-hidden="true"
    >
      <path d={PULSE_PATH} pathLength="1" />
    </svg>
  );
}
