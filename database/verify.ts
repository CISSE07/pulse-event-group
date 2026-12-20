import { strict as assert } from 'node:assert';
import { randomUUID } from 'node:crypto';
import { existsSync } from 'node:fs';
import { getPool } from '../src/server/database/pool';
import { execute, query } from '../src/server/database/query';
import { book, Conflict, moveLead, toggleMaintenance } from '../src/modules/agency/repository';

for (const path of ['.env.local', '.env']) if (existsSync(path)) process.loadEnvFile(path);
const pool = getPool();
const tx = await pool.getConnection();
const marker = randomUUID();
const email = marker + '@example.invalid';
try {
  await tx.beginTransaction();
  const lead = await execute(`INSERT INTO leads (name,email,event_type,message,source)
    VALUES ('Test',?,'Mariage','Test','agence')`, [email], tx);
  await moveLead(tx,lead.insertId,'gagne');
  const [customer] = await query<{ id: number }>('SELECT id FROM clients WHERE email=?',[email],tx);
  assert.ok(customer);
  const item = await execute('INSERT INTO equipment(label) VALUES (?)',[marker],tx);
  const addEvent = async (start: string, end: string) => (await execute(
    "INSERT INTO agency_events(client_id,title,place,starts_at,ends_at) VALUES (?,'Test','Paris',?,?)",
    [customer.id, '2030-10-10 '+start, '2030-10-10 '+end], tx)).insertId;
  const a = await addEvent('12:00','14:00');
  const b = await addEvent('13:00','16:00');
  const c = await addEvent('14:00','15:00');
  await book(tx,item.insertId,a);
  await assert.rejects(book(tx,item.insertId,b), Conflict);
  await book(tx,item.insertId,c);
  await assert.rejects(toggleMaintenance(tx,item.insertId), Conflict);
  const second = await pool.getConnection();
  try {
    await second.beginTransaction();
    await assert.rejects(query('SELECT id FROM equipment WHERE id=? FOR UPDATE NOWAIT',[item.insertId],second),
      { code: 'ER_LOCK_NOWAIT' });
  } finally { await second.rollback(); second.release(); }
  await tx.rollback();
  assert.equal((await query('SELECT id FROM clients WHERE email=?',[email],tx)).length,0);
  assert.equal((await query('SELECT id FROM equipment WHERE label=?',[marker],tx)).length,0);
  console.log('Conversion, créneaux, maintenance, verrouillage et annulation validés.');
} finally {
  await tx.rollback();
  tx.release();
  await pool.end();
}
