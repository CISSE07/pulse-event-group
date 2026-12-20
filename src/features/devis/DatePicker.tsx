import { today as parisToday } from '@/modules/agency/dates';
import { useEffect, useId, useRef, useState } from 'react';

const WEEKDAYS = ['lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.', 'dim.'];
const monthFmt = new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric' });
const longFmt = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const shortFmt = new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });

const dayKey = (d: Date) => [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const addMonths = (d: Date, n: number) => {
  const target = new Date(d.getFullYear(), d.getMonth() + n, 1);
  const last = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
  return new Date(target.getFullYear(), target.getMonth(), Math.min(d.getDate(), last));
};
const sameDay = (a: Date | null, b: Date | null) => !!a && !!b && a.getTime() === b.getTime();
const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

// Les 6 semaines affichées pour un mois, du lundi au dimanche.
function monthGrid(year: number, month: number) {
  const first = new Date(year, month, 1);
  const start = addDays(first, -((first.getDay() + 6) % 7));
  return Array.from({ length: 6 }, (_, w) => Array.from({ length: 7 }, (_, d) => addDays(start, w * 7 + d)));
}

// Sélecteur de date aux couleurs du site (le calendrier natif du navigateur n'est pas stylisable).
// La date choisie est envoyée avec le formulaire au format jj/mm/aaaa.
export default function DatePicker({ name, label, disabled, onChange }: { onChange: () => void; name: string; label: string; disabled: boolean }) {
  const today = new Date(parisToday()+'T00:00:00');
  const [value, setValue] = useState<Date | null>(null);
  const [open, setOpen] = useState(false);
  const [focus, setFocus] = useState(today);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const gridRef = useRef<HTMLTableElement>(null);
  const id = useId();

  const weeks = monthGrid(focus.getFullYear(), focus.getMonth());
  const start = dayKey(weeks[0][0]);
  const [result,setResult] = useState<{start:string; dates:string[] | null}>();
  const ready = result?.start === start;
  const dates = ready ? result.dates : undefined;
  const unavailable = (day:Date) => !dates || dates.includes(dayKey(day));

  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch('/api/disponibilites?debut='+start,{signal:controller.signal,cache:'no-store'});
        if (!response.ok) throw new Error();
        const days = await response.json();
        if (!Array.isArray(days)) throw new Error();
        if (!controller.signal.aborted) setResult({start,dates:days});
      } catch {
        if (!controller.signal.aborted) setResult({start,dates:null});
      }
    }
    void load();
    return () => controller.abort();
  },[open,start]);

  // Fermeture au clic à l'extérieur.
  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e: MouseEvent) => {
      if (e.target instanceof Node && !rootRef.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open]);

  // Le focus suit le jour actif dans la grille.
  useEffect(() => {
    if (open) gridRef.current?.querySelector<HTMLElement>('[data-focus="true"]')?.focus();
  }, [open, focus]);

  useEffect(() => {
    if (disabled) setOpen(false);
  }, [disabled]);

  const openPicker = () => {
    setResult(undefined);
    setFocus(value && value >= today ? value : today);
    setOpen(true);
  };

  const close = () => {
    setOpen(false);
    triggerRef.current?.focus();
  };

  const choose = (d: Date) => {
    if (d < today || unavailable(d)) return;
    setValue(d);
    onChange();
    close();
  };

  const move = (d: Date) => setFocus(d < today ? today : d);

  const onKeyDown = (e: React.KeyboardEvent) => {
    // Entrée et Espace déclenchent le clic natif du bouton ciblé.
    const key = e.target instanceof HTMLButtonElement ? e.target.dataset.day : undefined;
    const active = key ? new Date(key+'T00:00:00') : focus;
    const keys: Record<string, () => void> = {
      ArrowLeft: () => move(addDays(active, -1)),
      ArrowRight: () => move(addDays(active, 1)),
      ArrowUp: () => move(addDays(active, -7)),
      ArrowDown: () => move(addDays(active, 7)),
      Home: () => move(addDays(active, -((active.getDay() + 6) % 7))),
      End: () => move(addDays(active, 6 - ((active.getDay() + 6) % 7))),
      PageUp: () => move(addMonths(active, -1)),
      PageDown: () => move(addMonths(active, 1)),
      Escape: () => close(),
    };
    if (keys[e.key]) {
      e.preventDefault();
      keys[e.key]();
    }
  };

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
                  {week.map((d: Date) => {
                    const outside = d.getMonth() !== focus.getMonth();
                    const past = d < today;
                    const blocked = !past && dates?.includes(dayKey(d));
                    const selected = !blocked && sameDay(d, value);
                    const isFocus = sameDay(d, focus);
                    return (
                      <td key={d.toISOString()} role="gridcell" aria-selected={selected}>
                        <button
                          type="button"
                          className={['dp__day', blocked && 'is-booked', outside && 'is-outside', sameDay(d, today) && 'is-today', selected && 'is-selected'].filter(Boolean).join(' ')}
                          tabIndex={isFocus ? 0 : -1}
                          data-focus={isFocus}
                          data-day={dayKey(d)}
                          disabled={past}
                          aria-disabled={past || unavailable(d)}
                          title={blocked ? 'Date déjà réservée ou indisponible' : undefined}
                          aria-label={capitalize(longFmt.format(d)) + (blocked ? ', indisponible' : '')}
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
          <div className="dp__status" role="status">
            {!ready ? 'Vérification des disponibilités…' : !dates ? 'Calendrier indisponible. Fermez puis réessayez.' :
              dates.length > 0 && <><s>24</s> Réservé ou indisponible</>}
          </div>
          <div className="dp__foot">
            <button type="button" className="dp__link" onClick={() => { setValue(null); close(); }} disabled={!value}>Effacer</button>
            <button type="button" className="dp__link" onClick={() => isCurrentMonth ? choose(today) : move(today)} disabled={isCurrentMonth && unavailable(today)}>Aujourd’hui</button>
          </div>
        </div>
      )}
    </div>
  );
}
