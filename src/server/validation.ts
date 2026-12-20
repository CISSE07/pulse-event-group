import { FORM, LIMITS } from '@/features/devis/options';

export type Devis = Record<keyof typeof LIMITS, string>;

function validDate(value: string) {
  if (!/^\d{2}\/\d{2}\/\d{4}$/.test(value)) return false;
  const [day, month, year] = value.split('/').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCDate() === day && date.getUTCMonth() === month - 1 && date.getUTCFullYear() === year;
}

export function parseDevis(form: FormData): Devis | null {
  const d: Devis = {
    type: '', guests: '', duration: '', reach: '', date: '', date_flexible: '',
    place: '', message: '', name: '', email: '', phone: '',
  };
  const seen = new Set<string>();
  for (const [field, value] of form) {
    if (typeof value !== 'string' || seen.has(field)) return null;
    seen.add(field);
    if (field === '_subject' || field === 'website') continue;
    if (!Object.hasOwn(LIMITS, field)) return null;
    const key = field as keyof Devis;
    if (value.length > LIMITS[key] || value.includes('\0')) return null;
    if (key !== 'message' && /[\r\n]/.test(value)) return null;
    d[key] = value.trim();
  }

  if (!d.name || !d.message || !FORM.types.includes(d.type) ||
      !FORM.guests.includes(d.guests) || !FORM.durations.includes(d.duration) ||
      (d.reach && !FORM.reach.includes(d.reach))) return null;

  if (!/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(d.email)) return null;
  if (d.phone && !/^[+\d(). -]+$/.test(d.phone)) return null;
  if (d.date_flexible && d.date_flexible !== 'Oui') return null;
  if (d.date && (d.date_flexible || !validDate(d.date))) return null;
  return d;
}
