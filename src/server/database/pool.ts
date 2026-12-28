import 'server-only';
import { createPool, type Pool } from 'mysql2/promise';

const runtime = globalThis as typeof globalThis & { pulsePool?: Pool };

export function databaseConfigured() {
  return Boolean(process.env.DB_NAME && process.env.DB_USER && (process.env.DB_PASSWORD || process.env.DB_SOCKET));
}

export function getPool() {
  if (!databaseConfigured()) throw new Error('Configuration MySQL manquante');
  return runtime.pulsePool ??= createPool({
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    socketPath: process.env.DB_SOCKET || undefined,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    ssl: process.env.DB_TLS === '1' ? { rejectUnauthorized: true } : undefined,
    charset: 'utf8mb4', dateStrings: true,
    connectionLimit: 5, queueLimit: 30, connectTimeout: 5000,
    multipleStatements: false,
    // MySQL 8 (caching_sha2_password) : après un redémarrage, son cache est vide et le pilote doit
    // demander la clé publique RSA du serveur. Acceptable car la connexion reste sur le réseau Docker interne.
    allowPublicKeyRetrieval: true,
  });
}
