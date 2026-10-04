import PulseLine from './PulseLine.jsx';
import { PROCESS } from '../data.js';
import { useInView } from '../hooks.js';

export default function Process() {
  const [ref, inView] = useInView(0.25);
  return (
    <section id="methode" className="section process">
      <div className="process__head">
        <div className="eyebrow eyebrow--accent">COMMENT ON TRAVAILLE</div>
        <h2 className="h2">De la première idée au dernier invité.</h2>
        <PulseLine width={160} />
      </div>
      <ol ref={ref} className={`process__steps${inView ? ' is-on' : ''}`}>
        {PROCESS.map((step, i) => (
          <li key={step.title} className="process__step" style={{ '--i': i }}>
            <span className="process__num">{String(i + 1).padStart(2, '0')}</span>
            <h3 className="process__title">{step.title}</h3>
            <p className="process__text">{step.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
