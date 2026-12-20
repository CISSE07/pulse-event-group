'use client';

import { useState } from 'react';

export default function Faq({ questions }: { questions: { q: string; a: string }[] }) {
  const [open, setOpen] = useState(0);
  return (
    <section id="faq" className="section faq">
      <div className="faq__head">
        <div className="eyebrow">QUESTIONS FRÉQUENTES</div>
        <h2 className="h2">Tout ce que vous vous demandez.</h2>
        <p className="faq__intro">
          Une autre question ? <a href="#contact">Écrivez-nous</a>, nous vous répondons avec plaisir.
        </p>
      </div>
      <ul className="faq__list">
        {questions.map((item, i) => {
          const isOpen = open === i;
          return (
            <li key={i} className={`faq__item${isOpen ? ' is-open' : ''}`}>
              <h3>
                <button
                  type="button"
                  className="faq__q"
                  id={`faq-q-${i}`}
                  aria-expanded={isOpen}
                  aria-controls={`faq-a-${i}`}
                  onClick={() => setOpen(isOpen ? -1 : i)}
                >
                  <span>{item.q}</span>
                  <span className="faq__icon" aria-hidden="true" />
                </button>
              </h3>
              <div className="faq__a" id={`faq-a-${i}`} role="region" aria-labelledby={`faq-q-${i}`} inert={!isOpen}>
                <div><p>{item.a}</p></div>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
