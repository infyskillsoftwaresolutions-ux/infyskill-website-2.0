// The website's own database (one SQLite file). Shared by the app and scripts/admin.mjs, so it is
// plain JavaScript. Each migration runs once, in order; PRAGMA user_version records how far we got.
// Never edit a migration that has shipped: add a new one at the end.
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const MIGRATIONS = [
  // 1: staff logins, sessions, certificates and the activity log.
  `
  CREATE TABLE admins (
    id INTEGER PRIMARY KEY,
    email TEXT NOT NULL UNIQUE COLLATE NOCASE,
    name TEXT NOT NULL DEFAULT '',
    password_hash TEXT NOT NULL,
    totp_secret TEXT,
    totp_enabled INTEGER NOT NULL DEFAULT 0,
    disabled INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
    last_login_at TEXT
  );
  CREATE TABLE sessions (
    id TEXT PRIMARY KEY,               -- SHA-256 of the cookie value; the value itself is never stored
    admin_id INTEGER NOT NULL REFERENCES admins(id) ON DELETE CASCADE,
    verified INTEGER NOT NULL DEFAULT 0, -- 1 once the authenticator code was accepted
    totp_tries INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
    expires_at TEXT NOT NULL,
    ip TEXT NOT NULL DEFAULT '',
    user_agent TEXT NOT NULL DEFAULT ''
  );
  CREATE INDEX sessions_admin ON sessions(admin_id);
  CREATE TABLE certificates (
    id INTEGER PRIMARY KEY,
    cert_id TEXT NOT NULL UNIQUE COLLATE NOCASE,
    name TEXT NOT NULL,
    programme TEXT NOT NULL DEFAULT '',
    type TEXT NOT NULL DEFAULT '' CHECK (type IN ('', 'internship', 'course', 'workshop')),
    designation TEXT NOT NULL DEFAULT '',
    duration TEXT NOT NULL DEFAULT '',
    link TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'valid' CHECK (status IN ('valid', 'revoked')),
    revoked_reason TEXT NOT NULL DEFAULT '',
    source TEXT NOT NULL DEFAULT 'admin',  -- admin | bulk | sheet
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
    updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
    created_by TEXT NOT NULL DEFAULT '',
    updated_by TEXT NOT NULL DEFAULT ''
  );
  CREATE INDEX certificates_created ON certificates(created_at);
  CREATE TABLE activity (
    id INTEGER PRIMARY KEY,
    at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
    actor TEXT NOT NULL,
    action TEXT NOT NULL,
    detail TEXT NOT NULL DEFAULT ''
  );
  CREATE INDEX activity_at ON activity(at);
  `,
  // 2 — Phase 2: the student's email, so the certificate PDF can be sent to them.
  `
  ALTER TABLE certificates ADD COLUMN email TEXT NOT NULL DEFAULT '';
  ALTER TABLE certificates ADD COLUMN emailed_at TEXT;
  `,
];

export function dataDir() {
  return process.env.DATA_DIR || path.join(process.cwd(), 'data');
}

export function openDatabase(file = path.join(dataDir(), 'infyskill.db')) {
  mkdirSync(path.dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000; PRAGMA synchronous = NORMAL;');
  migrate(db);
  return db;
}

function migrate(db) {
  const current = Number(db.prepare('PRAGMA user_version').get().user_version);
  for (let v = current; v < MIGRATIONS.length; v++) {
    db.exec('BEGIN IMMEDIATE');
    try {
      db.exec(MIGRATIONS[v]);
      db.exec(`PRAGMA user_version = ${v + 1}`);
      db.exec('COMMIT');
    } catch (error) {
      db.exec('ROLLBACK');
      throw error;
    }
  }
}
