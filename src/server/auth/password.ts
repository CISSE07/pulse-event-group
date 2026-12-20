import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';

function derive(password: string, salt: string) {
  return new Promise<Buffer>((resolve, reject) => {
    scrypt(password, salt, 64, { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 },
      (error, key) => error ? reject(error) : resolve(key));
  });
}

export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString('hex');
  const key = await derive(password, salt);
  return `s1:${salt}:${key.toString('hex')}`;
}

export async function verifyPassword(password: string, encoded = '') {
  const [version, salt, digest] = encoded.split(':');
  const key = await derive(password, salt || 'missing-account');
  const expected = Buffer.from(digest || '', 'hex');
  return version === 's1' && key.length === expected.length && timingSafeEqual(key, expected);
}
