'use client';

import { useEffect, useState } from 'react';

export default function LegalToc({ sections }: { sections: { id: string; title: string }[] }) {
  const [active, setActive] = useState(sections[0]?.id);
  // Sommaire : la section en cours de lecture est mise en évidence.
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-12% 0px -70% 0px' }
    );
    sections.forEach((s) => { const el = document.getElementById(s.id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, [sections]);

  return (
    <nav className="legal__toc" aria-label="Sommaire">
      <span className="legal__toc-title">SOMMAIRE</span>
      {sections.map((s) => (
        <a key={s.id} href={`#${s.id}`} className={active === s.id ? 'is-active' : ''} aria-current={active === s.id ? 'true' : undefined}>
          {s.title}
        </a>
      ))}
    </nav>
  );
}
