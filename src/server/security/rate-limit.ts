import 'server-only';
import { createHash } from 'node:crypto';
import { execute, query } from '@/server/database/query';
import { transaction } from '@/server/database/transaction';

export async function allowLogin(email: string) {
  const key = createHash('sha256').update(email).digest('hex');
  return transaction(async (tx) => {
    await execute('DELETE FROM login_limits WHERE expires_at <= UTC_TIMESTAMP() LIMIT 50', [], tx);
    await execute(`INSERT INTO login_limits VALUES (?,1,UTC_TIMESTAMP()+INTERVAL 10 MINUTE)
      ON DUPLICATE KEY UPDATE attempts=attempts+1`, [key], tx);
    const [row] = await query<{ attempts: number }>('SELECT attempts FROM login_limits WHERE account_hash=?', [key], tx);
    return row.attempts <= 8;
  });
}
