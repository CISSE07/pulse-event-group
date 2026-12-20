import 'server-only';
import type { PoolConnection } from 'mysql2/promise';
import { execute } from '@/server/database/query';

export function audit(tx: PoolConnection, actor: number | null, action: string, entity: number) {
  return execute('INSERT INTO audit_log(actor_id,action_name,entity_id) VALUES (?,?,?)',
    [actor, action, entity], tx);
}
