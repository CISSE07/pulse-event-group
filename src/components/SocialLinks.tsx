import { SOCIALS } from '@/data';

// Icônes pleines (les découpes sont faites avec fill-rule « evenodd »).
const ICONS = {
  instagram: (
    <>
      <path
        fillRule="evenodd"
        d="M8 3h8a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5V8a5 5 0 0 1 5-5zm0 1.8A3.2 3.2 0 0 0 4.8 8v8A3.2 3.2 0 0 0 8 19.2h8a3.2 3.2 0 0 0 3.2-3.2V8A3.2 3.2 0 0 0 16 4.8H8zm4 2.8a4.4 4.4 0 1 1 0 8.8 4.4 4.4 0 0 1 0-8.8zm0 1.8a2.6 2.6 0 1 0 0 5.2 2.6 2.6 0 0 0 0-5.2z"
      />
      <circle cx="17.2" cy="6.8" r="1.15" />
    </>
  ),
  facebook: (
    <path
      fillRule="evenodd"
      d="M12 2.5a9.5 9.5 0 1 0 0 19 9.5 9.5 0 0 0 0-19zm1.4 18.9v-7h2.5l.4-2.9h-2.9V9.6c0-.8.3-1.4 1.5-1.4h1.5V5.6a20 20 0 0 0-2.2-.1c-2.2 0-3.7 1.3-3.7 3.8v2.2H8v2.9h2.5v7z"
    />
  ),
  linkedin: (
    <path
      fillRule="evenodd"
      d="M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm3 3.4a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8zM6.8 10.2v7.3h2.4v-7.3H6.8zm4.2 0v7.3h2.4v-3.8c0-1 .6-1.7 1.5-1.7s1.2.7 1.2 1.7v3.8h2.4v-4.2c0-2.1-.8-3.3-2.8-3.3-1.1 0-2 .5-2.4 1.2v-1H11z"
    />
  ),
  tiktok: <path d="M14.2 3h2.9c.3 2.4 1.8 4 4.4 4.2v3a7.5 7.5 0 0 1-4.4-1.4v6.6a5.9 5.9 0 1 1-5.9-5.9c.3 0 .6 0 .9.1v3.1a2.9 2.9 0 1 0 2.1 2.8V3z" />,
};

// Attire légèrement l'icône vers la souris (ordinateur uniquement).
function onMagnet(e: React.PointerEvent<HTMLAnchorElement>) {
  if (e.pointerType !== 'mouse') return;
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  const x = (e.clientX - r.left - r.width / 2) * 0.35;
  const y = (e.clientY - r.top - r.height / 2) * 0.35;
  el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
}
function onMagnetLeave(e: React.PointerEvent<HTMLAnchorElement>) {
  e.currentTarget.style.transform = '';
}

// Icônes des réseaux : au survol, l'icône bat comme un cœur, une onde dorée se propage
// et le rond se remplit d'or.
export default function SocialLinks({ className = '' }) {
  return (
    <ul className={`socials ${className}`}>
      {SOCIALS.filter((s) => s.href && s.href !== '#').map((s) => (
        <li key={s.label}>
          <a
            href={s.href}
            className="social"
            aria-label={`Pulse Event Group sur ${s.label}`}
            target={s.href.startsWith('http') ? '_blank' : undefined}
            rel={s.href.startsWith('http') ? 'noreferrer' : undefined}
            onPointerMove={onMagnet}
            onPointerLeave={onMagnetLeave}
          >
            <svg className="social__icon" width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              {ICONS[s.icon]}
            </svg>
          </a>
        </li>
      ))}
    </ul>
  );
}
