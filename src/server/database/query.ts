import 'server-only';
import type { PoolConnection, ResultSetHeader, RowDataPacket } from 'mysql2/promise';
import { getPool } from './pool';

type Value = string | number | boolean | Buffer | null;

export async function query<T>(sql: string, values: Value[] = [], tx?: PoolConnection): Promise<T[]> {
  const [rows] = await (tx ?? getPool()).execute<RowDataPacket[]>(sql, values);
  return rows as T[];
}

export async function execute(sql: string, values: Value[] = [], tx?: PoolConnection) {
  const [result] = await (tx ?? getPool()).execute<ResultSetHeader>(sql, values);
  return result;
}
