import 'server-only';
import { createHash, randomBytes } from 'node:crypto';
import { cookies } from 'next/headers';
import { cache } from 'react';
import { execute, query } from '@/server/database/query';
import { transaction } from '@/server/database/transaction';
import { audit } from '@/server/security/audit-log';
import type { Staff } from './permissions';

const cookie = 'pulse_session';
const digest = (token: string) => createHash('sha256').update(token).digest('hex');

export const currentUser = cache(async () => {
  const token = (await cookies()).get(cookie)?.value;
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return null;
  const [user] = await query<Staff>(`SELECT u.id,u.name,u.role FROM staff_sessions s
    JOIN staff u ON u.id=s.staff_id WHERE s.token_hash=? AND s.expires_at>UTC_TIMESTAMP() AND u.active=1`,
    [digest(token)]);
  return user ?? null;
});

export async function startSession(userId: number) {
  const token = randomBytes(32).toString('hex');
  const jar = await cookies();
  await transaction(async (tx) => {
    await execute('DELETE FROM staff_sessions WHERE expires_at<=UTC_TIMESTAMP() OR token_hash=?',
      [digest(jar.get(cookie)?.value || '')], tx);
    await execute('INSERT INTO staff_sessions VALUES (?,?,UTC_TIMESTAMP()+INTERVAL 8 HOUR)', [digest(token), userId], tx);
    await audit(tx, userId, 'Connexion', userId);
  });
  jar.set(cookie, token, {
    httpOnly: true, sameSite: 'lax', path: '/', maxAge: 28800,
    secure: process.env.NODE_ENV === 'production' || process.env.SITE_URL?.startsWith('https://'),
  });
}

export async function endSession() {
  const jar = await cookies();
  const token = jar.get(cookie)?.value;
  if (token) await execute('DELETE FROM staff_sessions WHERE token_hash=?', [digest(token)]);
  jar.delete(cookie);
}
