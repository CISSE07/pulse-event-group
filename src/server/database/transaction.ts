import 'server-only';
import type { PoolConnection } from 'mysql2/promise';
import { getPool } from './pool';

export async function transaction<T>(work: (tx: PoolConnection) => Promise<T>) {
  const tx = await getPool().getConnection();
  try {
    await tx.beginTransaction();
    const result = await work(tx);
    await tx.commit();
    return result;
  } catch (error) {
    try { await tx.rollback(); } catch { tx.destroy(); }
    throw error;
  } finally {
    tx.release();
  }
}
