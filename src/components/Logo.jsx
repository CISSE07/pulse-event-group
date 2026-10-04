export default function Logo({ size = 'md' }) {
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
