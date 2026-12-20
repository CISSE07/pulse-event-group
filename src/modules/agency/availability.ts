import 'server-only';
import type { PoolConnection } from 'mysql2/promise';
import { query, execute } from '@/server/database/query';
import { dayRange } from './dates';
import { field, InputError } from './records';

type Block = 'reserve' | 'indisponible';
type Day = { day_date: string; reason: Block | null; capacity: number; confirmed: number };

export async function availability(start: string, length: number, tx?: PoolConnection) {
  // Les horaires sont en heure de Paris. Une fin à minuit exclut le lendemain.
  const rows = await query<Day>(`WITH RECURSIVE days(day_date,n) AS (
    SELECT CAST(? AS DATE), 1 UNION ALL SELECT day_date + INTERVAL 1 DAY,n+1 FROM days WHERE n < ?
  )
  SELECT d.day_date, b.reason, s.capacity,
    (SELECT COUNT(*) FROM agency_events e WHERE e.status='confirme'
     AND e.starts_at < d.day_date + INTERVAL 1 DAY AND e.ends_at > d.day_date) AS confirmed
  FROM days d CROSS JOIN calendar_settings s LEFT JOIN calendar_blocks b ON b.day_date=d.day_date
  ORDER BY d.day_date`, [start,length], tx);
  if (rows.length !== length) throw new Error('Calendrier incomplet');
  return rows.map(row => ({...row, closed: !!row.reason || row.confirmed >= row.capacity}));
}

export async function changeAvailability(tx: PoolConnection, form: FormData) {
  const start = field(form,'start',10);
  const end = field(form,'end',10);
  const days = dayRange(start,end);
  const reason = field(form,'reason',13);
  if (!days.length || !['reserve','indisponible','libre'].includes(reason)) throw new InputError();
  if (reason === 'libre') {
    await execute('DELETE FROM calendar_blocks WHERE day_date BETWEEN ? AND ?', [start,end], tx);
  } else {
    await execute(`INSERT INTO calendar_blocks(day_date, reason) VALUES ${days.map(() => '(?,?)').join(',')}
      ON DUPLICATE KEY UPDATE reason=?`, [...days.flatMap(day => [day,reason]),reason], tx);
  }
  return { label: reason+' · '+start+' au '+end, id: Number(start.replaceAll('-','')) };
}
