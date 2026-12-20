import 'server-only';
import type { PoolConnection } from 'mysql2/promise';
import { execute, query } from '@/server/database/query';
import { transaction } from '@/server/database/transaction';
import { audit } from '@/server/security/audit-log';
import { availability } from './availability';
import { today, validDay } from './dates';
import type { Devis } from '@/server/validation';
import type { AgencyEvent, Booking, Client, Equipment, Lead, Log } from './records';

export const clients = () => query<Client>('SELECT id,name,email,phone FROM clients ORDER BY name');
export const leads = () => query<Lead>('SELECT * FROM leads ORDER BY id DESC');
export const equipment = () => query<Equipment>('SELECT * FROM equipment ORDER BY label');
export const events = () => query<AgencyEvent>(`SELECT e.*, c.name AS client FROM agency_events e
  JOIN clients c ON c.id=e.client_id ORDER BY starts_at`);
export const reservations = () => query<Booking>(`SELECT r.*,e.title,e.starts_at,e.ends_at FROM reservations r
  JOIN agency_events e ON e.id=r.event_id WHERE e.status IN ('preparation','confirme') ORDER BY starts_at`);
export const logs = () => query<Log>(`SELECT a.*,COALESCE(s.name,'Site public') AS actor FROM audit_log a
  LEFT JOIN staff s ON s.id=a.actor_id ORDER BY a.id DESC LIMIT 100`);

export async function receiveLead(d: Devis) {
  return transaction(async tx => {
    if (d.date) {
      const day = d.date.split('/').reverse().join('-');
      if (!validDay(day) || day < today() || (await availability(day,1,tx))[0].closed) throw new Conflict();
    }
    const { insertId } = await execute(`INSERT INTO leads
      (name,email,phone,event_type,place,preferred_date,guests,duration,reach,message,source,mail_status)
      VALUES (?,?,?,?,?,?,?,?,?,?,'site','attente')`, [d.name, d.email, d.phone, d.type, d.place,
      d.date || 'À définir', d.guests, d.duration, d.reach, d.message], tx);
    await audit(tx, null, 'Demande de devis', insertId);
    return insertId;
  });
}

export async function updateDelivery(id: number, status: 'envoye' | 'simulation' | 'echec') {
  await execute('UPDATE leads SET mail_status=? WHERE id=?', [status, id]);
}

export class Conflict extends Error {}

export async function moveLead(tx: PoolConnection, id: number, stage: Lead['stage']) {
  const [lead] = await query<Lead>('SELECT * FROM leads WHERE id=? FOR UPDATE', [id], tx);
  if (!lead || lead.stage === 'gagne') throw new Conflict();
  if (stage === 'gagne') {
    const client = await execute(`INSERT INTO clients(name,email,phone) VALUES (?,?,?)
      ON DUPLICATE KEY UPDATE id=LAST_INSERT_ID(id)`, [lead.name, lead.email, lead.phone], tx);
    await execute('UPDATE leads SET stage=?,client_id=? WHERE id=?', [stage, client.insertId, id], tx);
  } else await execute('UPDATE leads SET stage=? WHERE id=?', [stage, id], tx);
}

export async function book(tx: PoolConnection, equipmentId: number, eventId: number) {
  // Sérialise les écritures sur une borne, y compris quand aucune réservation n’existe.
  const [item] = await query<Equipment>('SELECT * FROM equipment WHERE id=? FOR UPDATE', [equipmentId], tx);
  const [event] = await query<AgencyEvent>('SELECT * FROM agency_events WHERE id=? FOR UPDATE', [eventId], tx);
  if (!item || item.maintenance || !event || !['preparation','confirme'].includes(event.status)) throw new Conflict();
  const overlapping = await query(`SELECT r.event_id FROM reservations r JOIN agency_events e ON r.event_id=e.id
    WHERE equipment_id=? AND e.status IN ('preparation','confirme')
    AND e.starts_at < ? AND e.ends_at > ? FOR UPDATE`, [equipmentId, event.ends_at, event.starts_at], tx);
  if (overlapping.length) throw new Conflict();
  await execute('INSERT INTO reservations(equipment_id,event_id) VALUES (?,?)', [equipmentId, eventId], tx);
}

export async function toggleMaintenance(tx: PoolConnection, id: number) {
  const [item] = await query<Equipment>('SELECT * FROM equipment WHERE id=? FOR UPDATE', [id], tx);
  if (!item) throw new Conflict();
  if (!item.maintenance && (await query(`SELECT event_id FROM reservations r JOIN agency_events e ON r.event_id=e.id
    WHERE equipment_id=? AND e.status IN ('preparation','confirme') FOR UPDATE`, [id], tx)).length) throw new Conflict();
  await execute('UPDATE equipment SET maintenance=NOT maintenance WHERE id=?', [id], tx);
}
