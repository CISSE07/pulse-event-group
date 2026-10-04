// Logo texte « PULSE — EVENT GROUP — ».
// `split` découpe le nom lettre par lettre pour pouvoir l'animer (écran d'entrée).
export default function Logo({ size = 'md', split = false }) {
  if (!split) {
    return (
      <span className={`logo logo--${size}`}>
        <span className="logo__name">PULSE</span>
        <span className="logo__sub">
          <span className="logo__rule" />
          EVENT GROUP
          <span className="logo__rule" />
        </span>
      </span>
    );
  }
  return (
    <span className={`logo logo--${size} logo--split`} role="img" aria-label="Pulse Event Group">
      <span className="logo__name" aria-hidden="true">
        {'PULSE'.split('').map((letter, i) => (
          <span key={i} className="logo__letter" style={{ '--i': i }}>{letter}</span>
        ))}
      </span>
      <span className="logo__sub" aria-hidden="true">
        <span className="logo__rule" />
        <span className="logo__subtext">EVENT GROUP</span>
        <span className="logo__rule" />
      </span>
    </span>
  );
}
