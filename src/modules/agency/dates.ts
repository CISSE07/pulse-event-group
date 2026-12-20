export function today() {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Paris' }).format(new Date());
}

export function displayDate(value: string) {
  return new Date(value.slice(0,10) + 'T12:00:00Z').toLocaleDateString('fr-FR',
    { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
}

export function slot(start: string, end: string) {
  const otherDay = end.slice(0,10) !== start.slice(0,10);
  return displayDate(start) + ' · ' + start.slice(11,16) + ' – ' + (otherDay ? displayDate(end) + ' · ' : '') + end.slice(11,16);
}

export function euros(cents: number) {
  return (cents / 100).toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' });
}

export function validDay(day: string) {
  const date = new Date(day + 'T00:00:00Z');
  return /^(18|19|20|21|22)\d\d-\d\d-\d\d$/.test(day) &&
    Number.isFinite(date.getTime()) && date.toISOString().startsWith(day);
}

export function dayRange(start: string, end: string) {
  if (!validDay(start) || !validDay(end)) return [];
  const count = (Date.parse(end) - Date.parse(start)) / 86400000 + 1;
  if (count < 1 || count > 366) return [];
  return Array.from({length: count}, (_, i) => new Date(Date.parse(start) + i * 86400000).toISOString().slice(0,10));
}

export function monthGrid(current: string) {
  const [year,month] = current.split('-').map(Number);
  const at = (delta: number, date = 1) => new Date(Date.UTC(year,month-1+delta,date));
  const first = at(0);
  const offset = (first.getUTCDay()+6)%7;
  const length = Math.ceil((offset+at(1,0).getUTCDate())/7)*7;
  return {
    label: first.toLocaleDateString('fr-FR',{month:'long',year:'numeric',timeZone:'UTC'}),
    prev: at(-1).toISOString().slice(0,7),
    next: at(1).toISOString().slice(0,7),
    days: Array.from({length},(_,i) => at(0,i+1-offset).toISOString().slice(0,10)),
  };
}
