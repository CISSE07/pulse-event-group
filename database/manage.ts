import { Writable } from 'node:stream';
import { createInterface } from 'node:readline/promises';
import { existsSync } from 'node:fs';
import { readFile, readdir } from 'node:fs/promises';
import type { RowDataPacket } from 'mysql2';
import { getPool } from '../src/server/database/pool';
import { hashPassword } from '../src/server/auth/password';

for (const path of ['.env.local', '.env']) if (existsSync(path)) process.loadEnvFile(path);
const [command, email, name, role = 'admin'] = process.argv.slice(2);
const db = getPool();

async function inspect() {
  const [server] = await db.query<RowDataPacket[]>('SELECT DATABASE() AS db, VERSION() AS version');
  const [tables] = await db.query<RowDataPacket[]>('SELECT TABLE_NAME AS table_name,ENGINE AS engine FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE()');
  const [keys] = await db.query<RowDataPacket[]>(`SELECT TABLE_NAME AS child,COLUMN_NAME AS field, REFERENCED_TABLE_NAME AS parent
    FROM information_schema.KEY_COLUMN_USAGE WHERE TABLE_SCHEMA=DATABASE() AND REFERENCED_TABLE_NAME IS NOT NULL`);
  console.log(server[0], tables, keys);
}

async function migrate() {
  const tx = await db.getConnection();
  try {
    const [lock] = await tx.query<RowDataPacket[]>("SELECT GET_LOCK(CONCAT('pulse_',DATABASE()),10) AS acquired");
    if (lock[0].acquired !== 1) throw new Error('Migration en cours');
    await tx.query('CREATE TABLE IF NOT EXISTS schema_versions (filename VARCHAR(190) PRIMARY KEY, applied_at DATETIME DEFAULT CURRENT_TIMESTAMP)');
    for (const file of (await readdir('database/migrations')).filter(f => f.endsWith('.sql')).sort()) {
      const [rows] = await tx.execute<RowDataPacket[]>('SELECT filename FROM schema_versions WHERE filename=?', [file]);
      if (rows.length) continue;
      const sql = await readFile('database/migrations/' + file, 'utf8');
      for (const statement of sql.split(/;\s*(?:\n|$)/)) if (statement.trim()) await tx.query(statement);
      await tx.execute('INSERT INTO schema_versions(filename) VALUES (?)', [file]);
      console.log('Migration appliquée', file);
    }
  } finally {
    tx.destroy();
  }
}

async function createStaff() {
  if (!name?.trim() || name.length > 100 || !/^\S+@\S+\.\S+$/.test(email) || !['admin','operations','commercial'].includes(role)) {
    throw new Error('Utilisation : npm run db:user -- adresse nom [admin|operations|commercial]');
  }
  let password = '';
  if (process.stdin.isTTY) {
    const silent = new Writable({ write(_chunk, _encoding, done) { done(); } });
    const terminal = createInterface({ input: process.stdin, output: silent, terminal: true });
    try {
      process.stderr.write('Mot de passe (14 à 128 caractères, saisie masquée) : ');
      password = await terminal.question('');
      process.stderr.write('\nConfirmez le mot de passe : ');
      if (password !== await terminal.question('')) throw new Error('Les mots de passe diffèrent.');
    } finally { terminal.close(); process.stderr.write('\n'); }
  } else {
    for await (const chunk of process.stdin) password += chunk;
    password = password.replace(/\r?\n$/, '');
  }
  if (password.length < 14 || password.length > 128) throw new Error('Mot de passe de 14 à 128 caractères requis.');
  await db.execute('INSERT INTO staff(email,name,password_hash,role) VALUES (?,?,?,?)',
    [email.toLowerCase(), name.trim(), await hashPassword(password), role]);
  console.log('Compte créé.');
}

try {
  if (command === 'check') await inspect();
  else if (command === 'migrate') await migrate();
  else if (command === 'user') await createStaff();
  else throw new Error('Commande inconnue');
} catch (error) {
  console.error(error instanceof Error ? ('code' in error ? error.code : error.message) : 'Commande impossible.');
  process.exitCode = 1;
} finally { await db.end(); }
