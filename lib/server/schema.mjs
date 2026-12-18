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
  // 3 — Phase 3: exams (written on InfyTrak), student registrations and exam results,
  // and certificates of type 'exam' that carry the score. SQLite can't change a CHECK rule
  // in place, so the certificates table is rebuilt with the same rows.
  `
  CREATE TABLE exams (
    id INTEGER PRIMARY KEY,
    slug TEXT NOT NULL UNIQUE COLLATE NOCASE,
    title TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT '',
    summary TEXT NOT NULL DEFAULT '',
    about TEXT NOT NULL DEFAULT '',
    topics TEXT NOT NULL DEFAULT '',            -- comma separated
    questions INTEGER NOT NULL DEFAULT 0,
    duration_min INTEGER NOT NULL DEFAULT 0,
    pass_percent REAL NOT NULL DEFAULT 60,
    fee_paise INTEGER NOT NULL DEFAULT 0,        -- 0 = free
    attempts INTEGER NOT NULL DEFAULT 1,
    link_days INTEGER NOT NULL DEFAULT 7,
    infytrak_url TEXT NOT NULL,
    certificate_title TEXT NOT NULL DEFAULT '',  -- printed on the certificate; defaults to the title
    opens_at TEXT,
    closes_at TEXT,
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'closed')),
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
    updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
    created_by TEXT NOT NULL DEFAULT '',
    updated_by TEXT NOT NULL DEFAULT ''
  );
  CREATE TABLE registrations (
    id INTEGER PRIMARY KEY,
    exam_id INTEGER NOT NULL REFERENCES exams(id),
    name TEXT NOT NULL,
    email TEXT NOT NULL COLLATE NOCASE,
    phone TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL CHECK (status IN ('registered', 'pending_payment', 'paid', 'refunded')),
    amount_paise INTEGER NOT NULL DEFAULT 0,
    order_id TEXT,
    payment_id TEXT,
    result TEXT NOT NULL DEFAULT '' CHECK (result IN ('', 'passed', 'failed')),
    score REAL,
    max_score REAL,
    percent REAL,
    certificate_id INTEGER,
    result_at TEXT,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
    paid_at TEXT,
    ip TEXT NOT NULL DEFAULT ''
  );
  CREATE INDEX registrations_exam_email ON registrations(exam_id, email);
  CREATE UNIQUE INDEX registrations_order ON registrations(order_id) WHERE order_id IS NOT NULL;

  CREATE TABLE certificates_v3 (
    id INTEGER PRIMARY KEY,
    cert_id TEXT NOT NULL UNIQUE COLLATE NOCASE,
    name TEXT NOT NULL,
    programme TEXT NOT NULL DEFAULT '',
    type TEXT NOT NULL DEFAULT '' CHECK (type IN ('', 'internship', 'course', 'workshop', 'exam')),
    designation TEXT NOT NULL DEFAULT '',
    duration TEXT NOT NULL DEFAULT '',
    link TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'valid' CHECK (status IN ('valid', 'revoked')),
    revoked_reason TEXT NOT NULL DEFAULT '',
    source TEXT NOT NULL DEFAULT 'admin',  -- admin | bulk | sheet | exam
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
    updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
    created_by TEXT NOT NULL DEFAULT '',
    updated_by TEXT NOT NULL DEFAULT '',
    email TEXT NOT NULL DEFAULT '',
    emailed_at TEXT,
    exam_id INTEGER REFERENCES exams(id),
    score REAL,
    max_score REAL,
    pass_percent REAL
  );
  INSERT INTO certificates_v3 (id, cert_id, name, programme, type, designation, duration, link, status, revoked_reason,
      source, created_at, updated_at, created_by, updated_by, email, emailed_at)
    SELECT id, cert_id, name, programme, type, designation, duration, link, status, revoked_reason,
      source, created_at, updated_at, created_by, updated_by, email, emailed_at FROM certificates;
  DROP TABLE certificates;
  ALTER TABLE certificates_v3 RENAME TO certificates;
  CREATE INDEX certificates_created ON certificates(created_at);
  `,
  // 4: student detail forms (/f/link-name) and the responses that become certificates.
  `
  CREATE TABLE forms (
    id INTEGER PRIMARY KEY,
    slug TEXT NOT NULL UNIQUE COLLATE NOCASE,
    title TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    kind TEXT NOT NULL CHECK (kind IN ('workshop', 'internship', 'course', 'blank')),
    programme TEXT NOT NULL DEFAULT '',
    college TEXT NOT NULL DEFAULT '',
    start_date TEXT NOT NULL DEFAULT '',
    end_date TEXT NOT NULL DEFAULT '',
    questions TEXT NOT NULL,                    -- JSON list of questions
    thanks TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'open', 'closed')),
    one_per_email INTEGER NOT NULL DEFAULT 1,
    consent INTEGER NOT NULL DEFAULT 1,
    closes_on TEXT NOT NULL DEFAULT '',
    max_responses INTEGER NOT NULL DEFAULT 500,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
    updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
    created_by TEXT NOT NULL DEFAULT '',
    updated_by TEXT NOT NULL DEFAULT ''
  );
  CREATE TABLE form_responses (
    id INTEGER PRIMARY KEY,
    form_id INTEGER NOT NULL REFERENCES forms(id),
    name TEXT NOT NULL DEFAULT '',
    email TEXT NOT NULL DEFAULT '' COLLATE NOCASE,
    answers TEXT NOT NULL,                      -- JSON list of { id, label, value }
    consent INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'rejected', 'issued')),
    certificate_id INTEGER REFERENCES certificates(id),
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
  );
  CREATE INDEX form_responses_form ON form_responses(form_id, email);
  `,
  // 5: programme and dates can differ for each student
  `
  ALTER TABLE forms ADD COLUMN programme_mode TEXT NOT NULL DEFAULT 'same' CHECK (programme_mode IN ('same', 'pick'));
  ALTER TABLE forms ADD COLUMN programmes TEXT NOT NULL DEFAULT '[]';
  ALTER TABLE forms ADD COLUMN dates_mode TEXT NOT NULL DEFAULT 'same' CHECK (dates_mode IN ('same', 'student', 'later'));
  ALTER TABLE form_responses ADD COLUMN programme TEXT NOT NULL DEFAULT '';
  ALTER TABLE form_responses ADD COLUMN start_date TEXT NOT NULL DEFAULT '';
  ALTER TABLE form_responses ADD COLUMN end_date TEXT NOT NULL DEFAULT '';
  `,
  // 6: certificates are emailed by themselves, in the background
  `
  ALTER TABLE forms ADD COLUMN auto_email INTEGER NOT NULL DEFAULT 1;
  ALTER TABLE certificates ADD COLUMN email_state TEXT NOT NULL DEFAULT '' CHECK (email_state IN ('', 'queued', 'sending', 'failed'));
  ALTER TABLE certificates ADD COLUMN email_by TEXT NOT NULL DEFAULT '';
  `,
  // 7: paid exams (Razorpay): practice payments, refunds, and the email that carries the exam link.
  `
  ALTER TABLE registrations ADD COLUMN test INTEGER NOT NULL DEFAULT 0;
  ALTER TABLE registrations ADD COLUMN refunded_paise INTEGER NOT NULL DEFAULT 0;
  ALTER TABLE registrations ADD COLUMN link_sent_at TEXT;
  ALTER TABLE registrations ADD COLUMN link_tried_at TEXT;
  ALTER TABLE registrations ADD COLUMN link_tries INTEGER NOT NULL DEFAULT 0;
  CREATE INDEX registrations_status ON registrations(status);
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
