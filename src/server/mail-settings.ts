import 'server-only';
import { field, InputError } from '@/modules/agency/records';
import { databaseConfigured } from './database/pool';
import { query } from './database/query';

type Sender = { name: string; address: string };

export function parseSender(form: FormData): Sender {
  const name = field(form, 'name', 100);
  const address = field(form, 'address', 254);
  const [local, domain, extra] = address.split('@');
  if (/[\p{Cc}\p{Zl}\p{Zp}]/u.test(name) || !domain || extra !== undefined ||
      local.length > 64 || !/^[a-z0-9_+%-]+(?:\.[a-z0-9_+%-]+)*$/i.test(local) ||
      !domain.includes('.') || !domain.split('.').every(part => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(part))) {
    throw new InputError();
  }
  return { name, address };
}

export async function mailSender(): Promise<Sender> {
  if (databaseConfigured()) {
    const [saved] = await query<Sender>('SELECT sender_name AS name, sender_address AS address FROM mail_settings WHERE id=1');
    if (saved) return saved;
  }
  return { name: process.env.MAIL_FROM_NAME || 'Pulse Event Group', address: process.env.MAIL_FROM || '' };
}
