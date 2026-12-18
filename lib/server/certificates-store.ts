// Certificates kept in the website's database: the admin area writes here and the public
// "Verify certificate" page reads from here first (the Google Sheet is only a fallback).
import { db, logActivity, transaction } from './db';

export type CertType = '' | 'internship' | 'course' | 'workshop' | 'exam';
export type CertStatus = 'valid' | 'revoked';

export type CertRow = {
  id: number;
  certId: string;
  name: string;
  programme: string;
  type: CertType;
  designation: string;
  duration: string;
  link: string;
  status: CertStatus;
  revokedReason: string;
  email: string;
  emailedAt: string | null;
  examId: number | null;
  score: number | null;
  maxScore: number | null;
  passPercent: number | null;
  source: string;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  updatedBy: string;
};

export type CertInput = {
  certId: string;
  name: string;
  programme: string;
  type: CertType;
  designation: string;
  duration: string;
  link: string;
  email: string;
};

const TYPES: CertType[] = ['', 'internship', 'course', 'workshop', 'exam'];
// Certificate IDs: letters, digits and dashes, 4-40 characters (same rule as the verify page).
export const CERT_ID = /^[A-Z0-9][A-Z0-9-]{3,39}$/;
const YEAR_SQL = `CAST(substr(duration, -4) AS INTEGER)`; // durations end with the year, e.g. "... to 01/12/2026"

const COLS = `id, cert_id AS certId, name, programme, type, designation, duration, link, status,
  revoked_reason AS revokedReason, email, emailed_at AS emailedAt, exam_id AS examId, score, max_score AS maxScore, pass_percent AS passPercent, source, created_at AS createdAt, updated_at AS updatedAt,
  created_by AS createdBy, updated_by AS updatedBy`;

const tidy = (v: unknown, max: number) => (typeof v === 'string' ? v.replace(/ /g, ' ').replace(/\s+/g, ' ').trim().slice(0, max) : '');

export function toType(value: unknown): CertType {
  const v = String(value ?? '').trim().toLowerCase();
  if (v.startsWith('intern')) return 'internship';
  if (v.startsWith('course')) return 'course';
  if (v.startsWith('workshop')) return 'workshop';
  if (v.startsWith('exam')) return 'exam';
  return '';
}

/** Cleans and checks one certificate. Returns the clean value or a list of problems for the form. */
export function validate(raw: Partial<Record<keyof CertInput, unknown>>): { value?: CertInput; errors: Record<string, string> } {
  const value: CertInput = {
    certId: tidy(raw.certId, 40).toUpperCase().replace(/\s+/g, ''),
    name: tidy(raw.name, 120),
    programme: tidy(raw.programme, 160),
    type: TYPES.includes(raw.type as CertType) ? (raw.type as CertType) : toType(raw.type),
    designation: tidy(raw.designation, 60),
    duration: tidy(raw.duration, 80),
    link: tidy(raw.link, 500),
    email: tidy(raw.email, 160).toLowerCase(),
  };
  const errors: Record<string, string> = {};
  if (!CERT_ID.test(value.certId)) errors.certId = 'Use 4–40 letters, numbers or dashes.';
  if (value.name.length < 2) errors.name = 'Enter the name as printed on the certificate.';
  if (!value.programme) errors.programme = 'Enter the programme.';
  if (!value.type) errors.type = 'Choose Internship, Course or Workshop.';
  if (value.link && !/^https:\/\/\S+$/i.test(value.link)) errors.link = 'The link must start with https://';
  if (value.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.email)) errors.email = 'That email address doesn’t look right.';
  return Object.keys(errors).length ? { errors } : { value, errors };
}

export function getByCertId(certId: string): CertRow | null {
  return (db().prepare(`SELECT ${COLS} FROM certificates WHERE cert_id = ?`).get(certId.trim()) as CertRow | undefined) ?? null;
}

export function getById(id: number): CertRow | null {
  return (db().prepare(`SELECT ${COLS} FROM certificates WHERE id = ?`).get(id) as CertRow | undefined) ?? null;
}

export function count(): number {
  return Number((db().prepare('SELECT COUNT(*) AS n FROM certificates').get() as { n: number }).n);
}

export type ListQuery = { q?: string; type?: string; status?: string; year?: string; page?: number; pageSize?: number };

export function list({ q = '', type = '', status = '', year = '', page = 1, pageSize = 25 }: ListQuery) {
  const where: string[] = [];
  const args: (string | number)[] = [];
  const term = q.trim();
  if (term) {
    where.push(`(cert_id LIKE ? OR name LIKE ? OR programme LIKE ? OR designation LIKE ? OR email LIKE ?)`);
    const like = `%${term.replace(/[%_]/g, '')}%`;
    args.push(like, like, like, like, like);
  }
  if (TYPES.includes(type as CertType) && type) { where.push('type = ?'); args.push(type); }
  if (type === 'none') where.push(`type = ''`);
  if (status === 'valid' || status === 'revoked') { where.push('status = ?'); args.push(status); }
  if (/^20\d\d$/.test(year)) { where.push(`${YEAR_SQL} = ?`); args.push(Number(year)); }
  if (year === 'none') where.push(`duration NOT GLOB '*20[0-9][0-9]'`);
  if (status === 'nolink') where.push(`link = ''`);
  const sqlWhere = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const total = Number((db().prepare(`SELECT COUNT(*) AS n FROM certificates ${sqlWhere}`).get(...args) as { n: number }).n);
  const size = Math.min(Math.max(pageSize, 1), 200);
  const pages = Math.max(1, Math.ceil(total / size));
  const p = Math.min(Math.max(page, 1), pages);
  const rows = db()
    .prepare(`SELECT ${COLS} FROM certificates ${sqlWhere} ORDER BY created_at DESC, id DESC LIMIT ? OFFSET ?`)
    .all(...args, size, (p - 1) * size) as CertRow[];
  return { rows, total, page: p, pages, pageSize: size };
}

export function all(): CertRow[] {
  return db().prepare(`SELECT ${COLS} FROM certificates ORDER BY created_at, id`).all() as CertRow[];
}

/** Next free ID like INFY-IN-2026-0001 (IN internship, CO course, WS workshop). */
export function suggestId(type: CertType, year = new Date().getFullYear()): string {
  const code = type === 'course' ? 'CO' : type === 'workshop' ? 'WS' : type === 'exam' ? 'EX' : 'IN';
  const prefix = `INFY-${code}-${year}-`;
  const rows = db().prepare(`SELECT cert_id AS c FROM certificates WHERE cert_id LIKE ?`).all(`${prefix}%`) as { c: string }[];
  const max = rows.reduce((m, r) => Math.max(m, Number(r.c.slice(prefix.length)) || 0), 0);
  return `${prefix}${String(max + 1).padStart(4, '0')}`;
}

export function create(input: CertInput, actor: string, source = 'admin'): CertRow {
  const info = db()
    .prepare(
      `INSERT INTO certificates (cert_id, name, programme, type, designation, duration, link, email, source, created_by, updated_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(input.certId, input.name, input.programme, input.type, input.designation, input.duration, input.link, input.email ?? '', source, actor, actor);
  return getById(Number(info.lastInsertRowid))!;
}

export function update(id: number, input: CertInput, actor: string): CertRow | null {
  const before = getById(id);
  if (!before) return null;
  db()
    .prepare(
      `UPDATE certificates SET cert_id = ?, name = ?, programme = ?, type = ?, designation = ?, duration = ?, link = ?, email = ?,
         updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now'), updated_by = ? WHERE id = ?`,
    )
    .run(input.certId, input.name, input.programme, input.type, input.designation, input.duration, input.link, input.email ?? '', actor, id);
  const changed = (Object.keys(input) as (keyof CertInput)[]).filter(k => String(before[k]) !== String(input[k]));
  if (changed.length) logActivity(actor, 'edited', `${input.certId}: changed ${changed.join(', ')}`);
  return getById(id);
}

export function setStatus(id: number, status: CertStatus, reason: string, actor: string): CertRow | null {
  const row = getById(id);
  if (!row) return null;
  db()
    .prepare(`UPDATE certificates SET status = ?, revoked_reason = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now'), updated_by = ? WHERE id = ?`)
    .run(status, status === 'revoked' ? reason.slice(0, 200) : '', actor, id);
  logActivity(actor, status === 'revoked' ? 'revoked' : 'restored', `${row.certId}${reason && status === 'revoked' ? ` · “${reason.slice(0, 120)}”` : ''}`);
  return getById(id);
}

export function idsTaken(ids: string[]): Set<string> {
  const taken = new Set<string>();
  const stmt = db().prepare('SELECT cert_id AS c FROM certificates WHERE cert_id = ?');
  for (const id of ids) {
    const r = stmt.get(id) as { c: string } | undefined;
    if (r) taken.add(id.toUpperCase());
  }
  return taken;
}

/** Adds many certificates at once (bulk upload or sheet import). Rows whose ID already exists are skipped. */
export function insertMany(rows: CertInput[], actor: string, source: 'bulk' | 'sheet'): { added: number; skipped: string[] } {
  return transaction(() => {
    let added = 0;
    const skipped: string[] = [];
    const exists = db().prepare('SELECT 1 FROM certificates WHERE cert_id = ?');
    for (const r of rows) {
      if (exists.get(r.certId)) { skipped.push(r.certId); continue; }
      create(r, actor, source);
      added++;
    }
    return { added, skipped };
  });
}

export type Stats = {
  total: number;
  valid: number;
  revoked: number;
  byType: Record<'internship' | 'course' | 'workshop' | 'exam' | 'none', number>;
  byYear: { year: number; internship: number; course: number; workshop: number; exam: number; none: number }[];
  thisYear: number;
  thisWeek: number;
  attention: { noType: number; noYear: number; noLink: number; noDesignation: number };
};

export function stats(): Stats {
  const d = db();
  const one = (sql: string, ...a: (string | number)[]) => Number((d.prepare(sql).get(...a) as { n: number }).n);
  const byTypeRows = d.prepare(`SELECT type, COUNT(*) AS n FROM certificates WHERE status = 'valid' GROUP BY type`).all() as { type: string; n: number }[];
  const byType = { internship: 0, course: 0, workshop: 0, exam: 0, none: 0 };
  for (const r of byTypeRows) byType[(r.type || 'none') as keyof typeof byType] = Number(r.n);
  const yearRows = d
    .prepare(`SELECT ${YEAR_SQL} AS year, type, COUNT(*) AS n FROM certificates WHERE status = 'valid' AND duration GLOB '*20[0-9][0-9]' GROUP BY 1, 2 ORDER BY 1`)
    .all() as { year: number; type: string; n: number }[];
  const years = new Map<number, Stats['byYear'][number]>();
  for (const r of yearRows) {
    const y = Number(r.year);
    if (!years.has(y)) years.set(y, { year: y, internship: 0, course: 0, workshop: 0, exam: 0, none: 0 });
    years.get(y)![(r.type || 'none') as 'internship'] += Number(r.n);
  }
  const now = new Date().getFullYear();
  return {
    total: one('SELECT COUNT(*) AS n FROM certificates'),
    valid: one(`SELECT COUNT(*) AS n FROM certificates WHERE status = 'valid'`),
    revoked: one(`SELECT COUNT(*) AS n FROM certificates WHERE status = 'revoked'`),
    byType,
    byYear: [...years.values()].filter(y => y.year >= 2015 && y.year <= now + 1),
    thisYear: one(`SELECT COUNT(*) AS n FROM certificates WHERE status = 'valid' AND ${YEAR_SQL} = ?`, now),
    thisWeek: one(`SELECT COUNT(*) AS n FROM certificates WHERE created_at >= strftime('%Y-%m-%dT%H:%M:%fZ','now','-7 days') AND source <> 'sheet'`),
    attention: {
      noType: one(`SELECT COUNT(*) AS n FROM certificates WHERE type = ''`),
      noYear: one(`SELECT COUNT(*) AS n FROM certificates WHERE duration NOT GLOB '*20[0-9][0-9]'`),
      noLink: one(`SELECT COUNT(*) AS n FROM certificates WHERE link = '' AND status = 'valid'`),
      noDesignation: one(`SELECT COUNT(*) AS n FROM certificates WHERE designation = ''`),
    },
  };
}

export function recentActivity(limit = 8) {
  return db().prepare('SELECT id, at, actor, action, detail FROM activity ORDER BY id DESC LIMIT ?').all(limit) as {
    id: number; at: string; actor: string; action: string; detail: string;
  }[];
}

export function activityPage(page = 1, pageSize = 50) {
  const total = Number((db().prepare('SELECT COUNT(*) AS n FROM activity').get() as { n: number }).n);
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const p = Math.min(Math.max(page, 1), pages);
  const rows = db().prepare('SELECT id, at, actor, action, detail FROM activity ORDER BY id DESC LIMIT ? OFFSET ?').all(pageSize, (p - 1) * pageSize) as {
    id: number; at: string; actor: string; action: string; detail: string;
  }[];
  return { rows, total, page: p, pages };
}

export function markEmailed(id: number) {
  db().prepare(`UPDATE certificates SET email_state = '', emailed_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = ?`).run(id);
}
