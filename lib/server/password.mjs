// Password hashing with scrypt (built into Node). Shared by the app and scripts/admin.mjs.
// Stored as: scrypt$N$r$p$<salt base64>$<hash base64>
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

const N = 32768, R = 8, P = 1, LEN = 64;
const MAXMEM = 128 * N * R * 2;

export const MIN_PASSWORD_LENGTH = 10;

export function hashPassword(password) {
  const salt = randomBytes(16);
  const hash = scryptSync(password.normalize('NFKC'), salt, LEN, { N, r: R, p: P, maxmem: MAXMEM });
  return `scrypt$${N}$${R}$${P}$${salt.toString('base64')}$${hash.toString('base64')}`;
}

export function verifyPassword(password, stored) {
  const parts = String(stored || '').split('$');
  if (parts.length !== 6 || parts[0] !== 'scrypt') return false;
  const [n, r, p] = parts.slice(1, 4).map(Number);
  const salt = Buffer.from(parts[4], 'base64');
  const expected = Buffer.from(parts[5], 'base64');
  const actual = scryptSync(String(password).normalize('NFKC'), salt, expected.length, { N: n, r, p, maxmem: 128 * n * r * 2 });
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

/** A real-looking hash to compare against when the email is unknown, so timing gives nothing away. */
export const DUMMY_HASH = hashPassword(randomBytes(12).toString('hex'));
