export const stages = { nouveau: 'Nouveau', contacte: 'Contacté', devis: 'Devis envoyé', gagne: 'Gagné', perdu: 'Perdu' };
export const statuses = { preparation: 'En préparation', confirme: 'Confirmé', termine: 'Terminé', annule: 'Annulé' };
export type Client = { id: number; name: string; email: string; phone: string };
export type Lead = Client & {
  event_type: string; place: string; preferred_date: string; guests: string; duration: string;
  reach: string; message: string; stage: keyof typeof stages; source: string;
  mail_status: string; created_at: string;
};
export type AgencyEvent = {
  id: number; title: string; client: string; place: string; starts_at: string; ends_at: string;
  budget_cents: number; status: keyof typeof statuses;
};
export type Equipment = { id: number; label: string; maintenance: number };
export type Booking = { equipment_id: number; event_id: number; title: string; starts_at: string; ends_at: string };
export type Log = { id: number; actor: string; action_name: string; entity_id: number; created_at: string };

export class InputError extends Error {}

export function field(form: FormData, key: string, max: number, optional = false) {
  const value = form.get(key) ?? '';
  if (typeof value !== 'string' || value.length > max || (!optional && !value.trim())) throw new InputError();
  return value.trim();
}

export function identifier(form: FormData, key: string) {
  const value = field(form, key, 10);
  if (!/^[1-9]\d*$/.test(value) || Number(value) > 4294967295) throw new InputError();
  return Number(value);
}

export function contact(form: FormData) {
  const email = field(form, 'email', 254).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new InputError();
  return { name: field(form, 'name', 100), email, phone: field(form, 'phone', 32, true) };
}

export function eventInput(form: FormData) {
  const start = field(form, 'start', 16);
  const end = field(form, 'end', 16);
  for (const date of [start, end]) {
    const parsed = new Date(date + ':00Z');
    if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(date) || !Number.isFinite(parsed.getTime()) ||
      parsed.toISOString().slice(0, 16) !== date || date.slice(0, 4) < '1000') throw new InputError();
  }
  const budget = field(form, 'budget', 11, true).replace(',', '.') || '0';
  if (end <= start || !/^\d{1,8}(\.\d{1,2})?$/.test(budget) || Number(budget) > 42949672.95) throw new InputError();
  return { client: identifier(form, 'client'), title: field(form, 'title', 120), place: field(form, 'place', 200),
    start: start.replace('T', ' '), end: end.replace('T', ' '), budget: Math.round(Number(budget) * 100) };
}
