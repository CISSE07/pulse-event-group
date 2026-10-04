import { useEffect, useId, useRef, useState } from 'react';

const WEEKDAYS = ['lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.', 'dim.'];
const monthFmt = new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric' });
const longFmt = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const shortFmt = new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });

const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const addMonths = (d, n) => {
  const target = new Date(d.getFullYear(), d.getMonth() + n, 1);
  const last = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
  return new Date(target.getFullYear(), target.getMonth(), Math.min(d.getDate(), last));
};
const sameDay = (a, b) => a && b && a.getTime() === b.getTime();
const capitalize = (s) => s.charAt(0).toUpperCase() + s.slice(1);

// Les 6 semaines affichées pour un mois, du lundi au dimanche.
function monthGrid(year, month) {
  const first = new Date(year, month, 1);
  const start = addDays(first, -((first.getDay() + 6) % 7));
  return Array.from({ length: 6 }, (_, w) => Array.from({ length: 7 }, (_, d) => addDays(start, w * 7 + d)));
}

// Sélecteur de date aux couleurs du site (le calendrier natif du navigateur n'est pas stylisable).
// La date choisie est envoyée avec le formulaire au format jj/mm/aaaa.
export default function DatePicker({ name, label, disabled }) {
  const today = startOfDay(new Date());
  const [value, setValue] = useState(null);
  const [open, setOpen] = useState(false);
  const [focus, setFocus] = useState(today);
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const gridRef = useRef(null);
  const id = useId();

  // Fermeture au clic à l'extérieur.
  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => {
      if (!rootRef.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open]);

  // Le focus suit le jour actif dans la grille.
  useEffect(() => {
    if (open) gridRef.current?.querySelector('[data-focus="true"]')?.focus();
  }, [open, focus]);

  useEffect(() => {
    if (disabled) setOpen(false);
  }, [disabled]);

  const openPicker = () => {
    setFocus(value || today);
    setOpen(true);
  };

  const close = () => {
    setOpen(false);
    triggerRef.current?.focus();
  };

  const choose = (d) => {
    if (d < today) return;
    setValue(d);
    close();
  };

  const move = (d) => setFocus(d < today ? today : d);

  const onKeyDown = (e) => {
    const keys = {
      ArrowLeft: () => move(addDays(focus, -1)),
      ArrowRight: () => move(addDays(focus, 1)),
      ArrowUp: () => move(addDays(focus, -7)),
      ArrowDown: () => move(addDays(focus, 7)),
      Home: () => move(addDays(focus, -((focus.getDay() + 6) % 7))),
      End: () => move(addDays(focus, 6 - ((focus.getDay() + 6) % 7))),
      PageUp: () => move(addMonths(focus, -1)),
      PageDown: () => move(addMonths(focus, 1)),
      Enter: () => choose(focus),
      ' ': () => choose(focus),
      Escape: () => close(),
    };
    if (keys[e.key]) {
      e.preventDefault();
      keys[e.key]();
    }
  };

  const weeks = monthGrid(focus.getFullYear(), focus.getMonth());
  const isCurrentMonth = focus.getFullYear() === today.getFullYear() && focus.getMonth() === today.getMonth();

  return (
    <div ref={rootRef} className={`dp${open ? ' is-open' : ''}${value ? ' has-value' : ''}${disabled ? ' is-disabled' : ''}`}>
      <input type="hidden" name={name} value={value ? shortFmt.format(value) : ''} disabled={disabled} />
      <button
        ref={triggerRef}
        type="button"
        className="dp__trigger"
        id={`${id}-trigger`}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-labelledby={`${id}-label ${id}-trigger`}
        disabled={disabled}
        onClick={() => (open ? setOpen(false) : openPicker())}
      >
        <span className="dp__value">{value ? capitalize(longFmt.format(value)) : ''}</span>
        <svg className="dp__icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3.5" y="5" width="17" height="15.5" rx="2" />
          <path d="M3.5 10h17M8 3v4M16 3v4" />
        </svg>
      </button>
      <span className="dp__label" id={`${id}-label`}>{label}</span>
      <span className="ffield__line" aria-hidden="true" />

      {open && (
        <div className="dp__pop" role="dialog" aria-modal="false" aria-label={`Choisir : ${label}`}>
          <div className="dp__head">
            <button type="button" className="dp__nav" aria-label="Mois précédent" disabled={isCurrentMonth} onClick={() => move(addMonths(focus, -1))}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>
            </button>
            <span className="dp__month" aria-live="polite">{capitalize(monthFmt.format(focus))}</span>
            <button type="button" className="dp__nav" aria-label="Mois suivant" onClick={() => move(addMonths(focus, 1))}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
            </button>
          </div>
          <table ref={gridRef} className="dp__grid" role="grid" onKeyDown={onKeyDown}>
            <thead>
              <tr>{WEEKDAYS.map((d) => <th key={d} scope="col" abbr={d}>{d.charAt(0).toUpperCase()}</th>)}</tr>
            </thead>
            <tbody>
              {weeks.map((week, w) => (
                <tr key={w}>
                  {week.map((d) => {
                    const outside = d.getMonth() !== focus.getMonth();
                    const past = d < today;
                    const selected = sameDay(d, value);
                    const isFocus = sameDay(d, focus);
                    return (
                      <td key={d.toISOString()} role="gridcell" aria-selected={selected}>
                        <button
                          type="button"
                          className={['dp__day', outside && 'is-outside', sameDay(d, today) && 'is-today', selected && 'is-selected'].filter(Boolean).join(' ')}
                          tabIndex={isFocus ? 0 : -1}
                          data-focus={isFocus}
                          disabled={past}
                          aria-label={capitalize(longFmt.format(d))}
                          onClick={() => choose(d)}
                        >
                          {d.getDate()}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
          <div className="dp__foot">
            <button type="button" className="dp__link" onClick={() => { setValue(null); close(); }} disabled={!value}>Effacer</button>
            <button type="button" className="dp__link" onClick={() => choose(today)}>Aujourd’hui</button>
          </div>
        </div>
      )}
    </div>
  );
}
