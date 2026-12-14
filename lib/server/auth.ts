// Staff sign-in for /admin: email + password, then a 6-digit code from an authenticator app.
// The session cookie holds a random token; only its SHA-256 is stored, so a copy of the database
// can't be used to sign in. Cookies are HttpOnly + SameSite=Strict (no cross-site form posts).
import { createHash, randomBytes } from 'node:crypto';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { db, logActivity } from './db';
import { DUMMY_HASH, verifyPassword } from './password.mjs';
import { newSecret, verifyTotp } from './totp';

export const COOKIE = 'isa_session';
const SESSION_HOURS = 12;
const PENDING_MINUTES = 10; // time allowed between the password and the code
const MAX_TOTP_TRIES = 5;
/** ADMIN_2FA=off in the server's .env skips the authenticator code (password only). Anything else keeps it on. */
export const twoFactorOn = () => (process.env.ADMIN_2FA ?? '').trim().toLowerCase() !== 'off';

export type Admin = { id: number; email: string; name: string; totpEnabled: boolean };
type SessionRow = { id: string; adminId: number; verified: number; totpTries: number; expiresAt: string };

const sha = (s: string) => createHash('sha256').update(s).digest('hex');
const iso = (msFromNow: number) => new Date(Date.now() + msFromNow).toISOString();

function adminById(id: number): (Admin & { totpSecret: string | null; disabled: number }) | null {
  const r = db()
    .prepare('SELECT id, email, name, totp_enabled AS totpEnabled, totp_secret AS totpSecret, disabled FROM admins WHERE id = ?')
    .get(id) as { id: number; email: string; name: string; totpEnabled: number; totpSecret: string | null; disabled: number } | undefined;
  return r ? { ...r, totpEnabled: !!r.totpEnabled } : null;
}

async function setCookie(token: string, maxAgeSeconds: number) {
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
    maxAge: maxAgeSeconds,
  });
}

async function readSession(): Promise<SessionRow | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token || token.length > 100) return null;
  const row = db()
    .prepare('SELECT id, admin_id AS adminId, verified, totp_tries AS totpTries, expires_at AS expiresAt FROM sessions WHERE id = ?')
    .get(sha(token)) as SessionRow | undefined;
  if (!row) return null;
  if (row.expiresAt < new Date().toISOString()) {
    db().prepare('DELETE FROM sessions WHERE id = ?').run(row.id);
    return null;
  }
  return row;
}

/** Step 1. Returns what comes next, or null if the email/password is wrong. */
export async function signInWithPassword(email: string, password: string, ip: string, userAgent: string): Promise<'ok' | 'code' | 'setup' | null> {
  const a = db()
    .prepare('SELECT id, password_hash AS hash, totp_enabled AS totp, disabled FROM admins WHERE email = ?')
    .get(email.trim()) as { id: number; hash: string; totp: number; disabled: number } | undefined;
  const ok = verifyPassword(password, a?.hash ?? DUMMY_HASH);
  if (!a || !ok || a.disabled) return null;
  db().prepare(`DELETE FROM sessions WHERE expires_at < strftime('%Y-%m-%dT%H:%M:%fZ','now')`).run();
  const token = randomBytes(32).toString('base64url');
  if (!twoFactorOn()) {
    // Password only: straight to a full session.
    db()
      .prepare('INSERT INTO sessions (id, admin_id, verified, expires_at, ip, user_agent) VALUES (?, ?, 1, ?, ?, ?)')
      .run(sha(token), a.id, iso(SESSION_HOURS * 3_600_000), ip.slice(0, 64), userAgent.slice(0, 200));
    db().prepare(`UPDATE admins SET last_login_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = ?`).run(a.id);
    logActivity(email.trim().toLowerCase(), 'signed in', 'password only');
    await setCookie(token, SESSION_HOURS * 3600);
    return 'ok';
  }
  db()
    .prepare('INSERT INTO sessions (id, admin_id, verified, expires_at, ip, user_agent) VALUES (?, ?, 0, ?, ?, ?)')
    .run(sha(token), a.id, iso(PENDING_MINUTES * 60_000), ip.slice(0, 64), userAgent.slice(0, 200));
  await setCookie(token, PENDING_MINUTES * 60);
  if (!a.totp) {
    // First sign-in: make a secret now; it only becomes active once a correct code proves the app has it.
    db().prepare('UPDATE admins SET totp_secret = ? WHERE id = ? AND totp_enabled = 0').run(newSecret(), a.id);
    return 'setup';
  }
  return 'code';
}

/** The half-signed-in admin (password accepted, code still needed), for the code and setup screens. */
export async function pendingAdmin() {
  const s = await readSession();
  if (!s || s.verified) return null;
  const a = adminById(s.adminId);
  return a && !a.disabled ? a : null;
}

/** Step 2. Checks the authenticator code; on success the session becomes a full 12-hour session. */
export async function confirmCode(code: string): Promise<'ok' | 'wrong' | 'locked' | 'expired'> {
  const s = await readSession();
  if (!s || s.verified) return 'expired';
  const a = adminById(s.adminId);
  if (!a || a.disabled || !a.totpSecret) return 'expired';
  if (s.totpTries >= MAX_TOTP_TRIES) {
    db().prepare('DELETE FROM sessions WHERE id = ?').run(s.id);
    return 'locked';
  }
  if (!verifyTotp(a.totpSecret, code)) {
    db().prepare('UPDATE sessions SET totp_tries = totp_tries + 1 WHERE id = ?').run(s.id);
    return s.totpTries + 1 >= MAX_TOTP_TRIES ? 'locked' : 'wrong';
  }
  // New token after sign-in (so a token seen before the code step can't be reused).
  const token = randomBytes(32).toString('base64url');
  db().prepare('DELETE FROM sessions WHERE id = ?').run(s.id);
  db()
    .prepare(`INSERT INTO sessions (id, admin_id, verified, expires_at) VALUES (?, ?, 1, ?)`)
    .run(sha(token), a.id, iso(SESSION_HOURS * 3_600_000));
  if (!a.totpEnabled) {
    db().prepare('UPDATE admins SET totp_enabled = 1 WHERE id = ?').run(a.id);
    logActivity(a.email, 'set up', 'the authenticator app');
  }
  db().prepare(`UPDATE admins SET last_login_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = ?`).run(a.id);
  logActivity(a.email, 'signed in');
  await setCookie(token, SESSION_HOURS * 3600);
  return 'ok';
}

/** The fully signed-in admin, or null. Use in every admin page and API route. */
export async function currentAdmin(): Promise<Admin | null> {
  const s = await readSession();
  if (!s || !s.verified) return null;
  const a = adminById(s.adminId);
  if (!a || a.disabled) return null;
  return { id: a.id, email: a.email, name: a.name, totpEnabled: a.totpEnabled };
}

export async function signOut() {
  const token = (await cookies()).get(COOKIE)?.value;
  if (token) db().prepare('DELETE FROM sessions WHERE id = ?').run(sha(token));
  (await cookies()).delete(COOKIE);
}

export function listAdmins() {
  return db()
    .prepare('SELECT id, email, name, totp_enabled AS totpEnabled, disabled, created_at AS createdAt, last_login_at AS lastLoginAt FROM admins ORDER BY id')
    .all() as { id: number; email: string; name: string; totpEnabled: number; disabled: number; createdAt: string; lastLoginAt: string | null }[];
}

export function adminCount(): number {
  return Number((db().prepare('SELECT COUNT(*) AS n FROM admins').get() as { n: number }).n);
}

/**
 * For admin pages: the signed-in admin, or a redirect to the sign-in page.
 * Call it in every page, not only the layout: Next renders layouts and pages in parallel,
 * so a layout check alone does not stop a page from reading data.
 */
export async function requireAdminPage(): Promise<Admin> {
  const admin = await currentAdmin();
  if (!admin) redirect('/admin/login');
  return admin;
}
