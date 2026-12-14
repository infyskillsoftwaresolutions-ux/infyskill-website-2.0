// Exams listed on the website (the test itself is written on InfyTrak), student registrations,
// and turning an InfyTrak results file into exam certificates.
import { db, logActivity, transaction } from './db';
import { suggestId, type CertRow, getById as getCertById } from './certificates-store';
import { parseTable } from '../csv';

export type ExamStatus = 'draft' | 'published' | 'closed';

export type Exam = {
  id: number;
  slug: string;
  title: string;
  category: string;
  summary: string;
  about: string;
  topics: string[];
  questions: number;
  durationMin: number;
  passPercent: number;
  feePaise: number;
  attempts: number;
  linkDays: number;
  infytrakUrl: string;
  certificateTitle: string;
  opensAt: string | null;
  closesAt: string | null;
  status: ExamStatus;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  updatedBy: string;
};

export type ExamInput = Omit<Exam, 'id' | 'createdAt' | 'updatedAt' | 'createdBy' | 'updatedBy'>;

export const CATEGORIES = ['Programming', 'Web development', 'Data & AI', 'Cloud & DevOps', 'Testing', 'Aptitude', 'Communication', 'Other'];

const COLS = `id, slug, title, category, summary, about, topics, questions, duration_min AS durationMin,
  pass_percent AS passPercent, fee_paise AS feePaise, attempts, link_days AS linkDays, infytrak_url AS infytrakUrl,
  certificate_title AS certificateTitle, opens_at AS opensAt, closes_at AS closesAt, status,
  created_at AS createdAt, updated_at AS updatedAt, created_by AS createdBy, updated_by AS updatedBy`;

type Raw = Omit<Exam, 'topics'> & { topics: string };
const toExam = (r: Raw): Exam => ({
  ...r,
  topics: r.topics ? r.topics.split(',').map(t => t.trim()).filter(Boolean) : [],
  questions: Number(r.questions),
  durationMin: Number(r.durationMin),
  passPercent: Number(r.passPercent),
  feePaise: Number(r.feePaise),
  attempts: Number(r.attempts),
  linkDays: Number(r.linkDays),
});

export const slugify = (s: string) =>
  s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const int = (v: unknown) => {
  const n = typeof v === 'number' ? v : Number(String(v ?? '').trim());
  return Number.isFinite(n) ? n : NaN;
};

/** Checks what the admin typed. Returns the clean exam or a message per field. */
export function validateExam(body: Record<string, unknown>, id?: number): { input?: ExamInput; errors: Record<string, string> } {
  const errors: Record<string, string> = {};
  const title = str(body.title, 120);
  if (title.length < 4) errors.title = 'Give the exam a title.';
  const slug = slugify(str(body.slug, 80) || title);
  if (!slug) errors.slug = 'Use letters or numbers in the web address.';
  else {
    const taken = db().prepare(`SELECT id FROM exams WHERE slug = ?`).get(slug) as { id: number } | undefined;
    if (taken && taken.id !== id) errors.slug = 'Another exam already uses this web address.';
  }
  const infytrakUrl = str(body.infytrakUrl, 400);
  try {
    const u = new URL(infytrakUrl);
    if (u.protocol !== 'https:') throw new Error();
  } catch {
    errors.infytrakUrl = 'Paste the full InfyTrak test link (starting with https://).';
  }
  const questions = int(body.questions);
  if (!(questions >= 1 && questions <= 500)) errors.questions = '1 to 500.';
  const durationMin = int(body.durationMin);
  if (!(durationMin >= 1 && durationMin <= 600)) errors.durationMin = '1 to 600 minutes.';
  const passPercent = int(body.passPercent);
  if (!(passPercent >= 1 && passPercent <= 100)) errors.passPercent = '1 to 100.';
  const fee = int(body.feeRupees ?? 0);
  if (!(fee >= 0 && fee <= 100000)) errors.feeRupees = 'Enter the fee in rupees, or 0 for free.';
  const attempts = int(body.attempts ?? 1);
  if (!(attempts >= 1 && attempts <= 5)) errors.attempts = '1 to 5.';
  const linkDays = int(body.linkDays ?? 7);
  if (!(linkDays >= 1 && linkDays <= 90)) errors.linkDays = '1 to 90 days.';
  const opensAt = str(body.opensAt, 10) || null;
  const closesAt = str(body.closesAt, 10) || null;
  if (opensAt && !DATE.test(opensAt)) errors.opensAt = 'Pick a date.';
  if (closesAt && !DATE.test(closesAt)) errors.closesAt = 'Pick a date.';
  if (opensAt && closesAt && closesAt < opensAt) errors.closesAt = 'The close date is before the open date.';
  const status = (['draft', 'published', 'closed'] as const).find(s => s === body.status) ?? 'draft';
  const category = CATEGORIES.includes(str(body.category, 40)) ? str(body.category, 40) : 'Other';
  const topics = (Array.isArray(body.topics) ? body.topics : String(body.topics ?? '').split(','))
    .map(t => str(t, 40).replace(/,/g, ' '))
    .filter(Boolean)
    .slice(0, 12);
  if (Object.keys(errors).length) return { errors };
  return {
    errors,
    input: {
      slug,
      title,
      category,
      summary: str(body.summary, 300),
      about: str(body.about, 3000),
      topics,
      questions,
      durationMin,
      passPercent,
      feePaise: Math.round(fee * 100),
      attempts,
      linkDays,
      infytrakUrl,
      certificateTitle: str(body.certificateTitle, 120),
      opensAt,
      closesAt,
      status,
    },
  };
}

export function listExams(): (Exam & { registered: number; passed: number; issued: number })[] {
  const rows = db()
    .prepare(
      `SELECT ${COLS},
        (SELECT COUNT(*) FROM registrations r WHERE r.exam_id = exams.id AND r.status IN ('registered','paid')) AS registered,
        (SELECT COUNT(*) FROM registrations r WHERE r.exam_id = exams.id AND r.result = 'passed') AS passed,
        (SELECT COUNT(*) FROM certificates c WHERE c.exam_id = exams.id) AS issued
       FROM exams ORDER BY CASE status WHEN 'published' THEN 0 WHEN 'draft' THEN 1 ELSE 2 END, updated_at DESC`,
    )
    .all() as (Raw & { registered: number; passed: number; issued: number })[];
  return rows.map(r => ({ ...toExam(r), registered: Number(r.registered), passed: Number(r.passed), issued: Number(r.issued) }));
}

const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());

/** Open now: published, and today is within the open/close dates (India time). */
export function isOpen(e: Exam): boolean {
  const d = today();
  return e.status === 'published' && (!e.opensAt || e.opensAt <= d) && (!e.closesAt || e.closesAt >= d);
}

/** Exams shown on the public Exams page. */
export function publicExams(): Exam[] {
  const rows = db().prepare(`SELECT ${COLS} FROM exams WHERE status = 'published' ORDER BY created_at DESC`).all() as Raw[];
  return rows.map(toExam).filter(isOpen);
}

export function getExamBySlug(slug: string): Exam | null {
  const r = db().prepare(`SELECT ${COLS} FROM exams WHERE slug = ?`).get(slug) as Raw | undefined;
  return r ? toExam(r) : null;
}

export function getExamById(id: number): Exam | null {
  const r = db().prepare(`SELECT ${COLS} FROM exams WHERE id = ?`).get(id) as Raw | undefined;
  return r ? toExam(r) : null;
}

const ARGS = (e: ExamInput) => [
  e.slug, e.title, e.category, e.summary, e.about, e.topics.join(', '), e.questions, e.durationMin, e.passPercent,
  e.feePaise, e.attempts, e.linkDays, e.infytrakUrl, e.certificateTitle, e.opensAt, e.closesAt, e.status,
];

export function createExam(e: ExamInput, actor: string): Exam {
  const info = db()
    .prepare(
      `INSERT INTO exams (slug, title, category, summary, about, topics, questions, duration_min, pass_percent, fee_paise,
        attempts, link_days, infytrak_url, certificate_title, opens_at, closes_at, status, created_by, updated_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(...ARGS(e), actor, actor);
  logActivity(actor, 'exam.add', `${e.title} (${e.status})`);
  return getExamById(Number(info.lastInsertRowid))!;
}

export function updateExam(id: number, e: ExamInput, actor: string): Exam {
  db()
    .prepare(
      `UPDATE exams SET slug = ?, title = ?, category = ?, summary = ?, about = ?, topics = ?, questions = ?, duration_min = ?,
        pass_percent = ?, fee_paise = ?, attempts = ?, link_days = ?, infytrak_url = ?, certificate_title = ?, opens_at = ?,
        closes_at = ?, status = ?, updated_by = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')
       WHERE id = ?`,
    )
    .run(...ARGS(e), actor, id);
  logActivity(actor, 'exam.edit', `${e.title} (${e.status})`);
  return getExamById(id)!;
}

// ---------- Registrations ----------

export type Registration = {
  id: number;
  name: string;
  email: string;
  phone: string;
  status: 'registered' | 'pending_payment' | 'paid' | 'refunded';
  amountPaise: number;
  result: '' | 'passed' | 'failed';
  score: number | null;
  maxScore: number | null;
  percent: number | null;
  certificateId: number | null;
  certId: string | null;
  createdAt: string;
};

export function listRegistrations(examId: number): Registration[] {
  return db()
    .prepare(
      `SELECT r.id, r.name, r.email, r.phone, r.status, r.amount_paise AS amountPaise, r.result, r.score, r.max_score AS maxScore,
        r.percent, r.certificate_id AS certificateId, c.cert_id AS certId, r.created_at AS createdAt
       FROM registrations r LEFT JOIN certificates c ON c.id = r.certificate_id
       WHERE r.exam_id = ? AND r.status <> 'pending_payment' ORDER BY r.created_at DESC LIMIT 2000`,
    )
    .all(examId) as Registration[];
}

export const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** A student registering for a free exam. The same email again updates the name and phone. */
export function registerFree(exam: Exam, input: { name: string; email: string; phone: string; ip: string }) {
  const found = db()
    .prepare(`SELECT id FROM registrations WHERE exam_id = ? AND email = ? AND status = 'registered'`)
    .get(exam.id, input.email) as { id: number } | undefined;
  if (found) {
    db().prepare(`UPDATE registrations SET name = ?, phone = ? WHERE id = ?`).run(input.name, input.phone, found.id);
    return;
  }
  db()
    .prepare(`INSERT INTO registrations (exam_id, name, email, phone, status, ip) VALUES (?, ?, ?, ?, 'registered', ?)`)
    .run(exam.id, input.name, input.email, input.phone, input.ip);
}

// ---------- Results file → certificates ----------

const HEAD: Record<string, 'name' | 'email' | 'score' | 'max' | 'percent' | 'status'> = {
  name: 'name', 'student name': 'name', 'candidate name': 'name', candidate: 'name', 'full name': 'name', student: 'name',
  email: 'email', 'email id': 'email', 'email address': 'email', mail: 'email', 'e-mail': 'email',
  score: 'score', marks: 'score', 'marks obtained': 'score', 'total score': 'score', 'total marks obtained': 'score',
  'max score': 'max', 'maximum score': 'max', 'out of': 'max', 'max marks': 'max', 'total marks': 'max', maximum: 'max',
  percent: 'percent', percentage: 'percent', '%': 'percent', 'score %': 'percent', 'score (%)': 'percent',
  'pass or fail': 'status', result: 'status', status: 'status', 'pass/fail': 'status',
};

export type PlanRow = {
  line: number;
  name: string;
  email: string;
  score: number | null;
  maxScore: number | null;
  percent: number | null;
  action: 'issue' | 'failed' | 'not_paid' | 'already' | 'duplicate' | 'invalid';
  reason: string;
};

const num = (s: string) => {
  const n = Number(s.replace(/[%\s,]/g, ''));
  return s.trim() && Number.isFinite(n) ? n : null;
};

/** Reads the InfyTrak results file and works out who gets a certificate. Changes nothing. */
export function planResults(exam: Exam, text: string): { rows: PlanRow[]; error?: string } {
  const table = parseTable(text);
  if (table.length < 2) return { rows: [], error: 'The file has no results. Download the results from InfyTrak as CSV.' };
  // Header names in any case; stray marks before the first letter (a byte-order mark, quotes) are ignored.
  const cols = table[0].map(h => HEAD[h.toLowerCase().replace(/^[^a-z%]+/, '').replace(/\s+/g, ' ').trim()]);
  const at = (k: string) => cols.indexOf(k as never);
  if (at('email') < 0) return { rows: [], error: 'The file needs an Email column. In InfyTrak, turn on the Email column before downloading.' };
  if (at('score') < 0) return { rows: [], error: 'The file needs a Score column, so the score can go on the certificate.' };

  const regs = db()
    .prepare(`SELECT email, name, status FROM registrations WHERE exam_id = ? AND status IN ('registered','paid') ORDER BY created_at`)
    .all(exam.id) as { email: string; name: string; status: string }[];
  const regBy = new Map<string, { name: string; paid: boolean }>();
  for (const r of regs) {
    const k = r.email.toLowerCase();
    const prev = regBy.get(k);
    regBy.set(k, { name: r.name, paid: (prev?.paid ?? false) || r.status === 'paid' });
  }
  const issued = new Set(
    (db().prepare(`SELECT lower(email) AS e FROM certificates WHERE exam_id = ?`).all(exam.id) as { e: string }[]).map(r => r.e),
  );
  const paid = exam.feePaise > 0;

  const rows: PlanRow[] = table.slice(1).map((cells, i) => {
    const get = (k: string) => (at(k) >= 0 ? (cells[at(k)] ?? '').trim() : '');
    const email = get('email').toLowerCase();
    let score: number | null = null, maxScore: number | null = null;
    const raw = get('score');
    const both = raw.match(/^(-?\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)/);
    if (both) { score = Number(both[1]); maxScore = Number(both[2]); }
    else { score = num(raw); maxScore = num(get('max')); }
    let percent = maxScore ? Math.round((score! / maxScore) * 1000) / 10 : num(get('percent'));
    if (percent !== null && (percent < 0 || percent > 100)) percent = null;
    const reg = regBy.get(email);
    const name = (reg?.name || get('name')).trim();
    const base = { line: i + 2, name, email, score, maxScore, percent };
    if (!EMAIL.test(email)) return { ...base, action: 'invalid', reason: 'No valid email' };
    if (score === null || !maxScore) return { ...base, action: 'invalid', reason: 'Score or maximum score missing' };
    if (score > maxScore) return { ...base, action: 'invalid', reason: 'Score is more than the maximum' };
    if (!name) return { ...base, action: 'invalid', reason: 'No name' };
    if (percent! < exam.passPercent) return { ...base, action: 'failed', reason: `Below pass mark (${exam.passPercent}%)` };
    if (paid && !reg?.paid) return { ...base, action: 'not_paid', reason: 'No payment from this email' };
    if (issued.has(email)) return { ...base, action: 'already', reason: 'Certificate already issued' };
    return { ...base, action: 'issue', reason: '' };
  });

  // One certificate per email: keep the best passing row.
  const best = new Map<string, PlanRow>();
  for (const r of rows) if (r.action === 'issue') {
    const b = best.get(r.email);
    if (!b || (r.percent ?? 0) > (b.percent ?? 0)) best.set(r.email, r);
  }
  for (const r of rows) if (r.action === 'issue' && best.get(r.email) !== r) { r.action = 'duplicate'; r.reason = 'Same email appears again'; }
  return { rows };
}

/** Issues the certificates for every "issue" row and records each student's result. */
export function issueFromPlan(exam: Exam, rows: PlanRow[], examDate: string, actor: string): CertRow[] {
  const dmy = examDate.split('-').reverse().join('/');
  const programme = exam.certificateTitle || exam.title;
  const created: number[] = [];
  transaction(() => {
    const insert = db().prepare(
      `INSERT INTO certificates (cert_id, name, programme, type, designation, duration, email, source, exam_id, score, max_score, pass_percent, created_by, updated_by)
       VALUES (?, ?, ?, 'exam', 'Candidate', ?, ?, 'exam', ?, ?, ?, ?, ?, ?)`,
    );
    const mark = db().prepare(
      `UPDATE registrations SET result = ?, score = ?, max_score = ?, percent = ?, certificate_id = COALESCE(?, certificate_id),
        result_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE exam_id = ? AND email = ? AND status IN ('registered','paid')`,
    );
    const year = Number(examDate.slice(0, 4)) || new Date().getFullYear();
    for (const r of rows) {
      if (r.action === 'issue') {
        const info = insert.run(suggestId('exam', year), r.name, programme, dmy, r.email, exam.id, r.score, r.maxScore, exam.passPercent, actor, actor);
        const id = Number(info.lastInsertRowid);
        created.push(id);
        mark.run('passed', r.score, r.maxScore, r.percent, id, exam.id, r.email);
      } else if (r.action === 'failed') {
        mark.run('failed', r.score, r.maxScore, r.percent, null, exam.id, r.email);
      }
    }
    logActivity(actor, 'exam.results', `${exam.title}: ${created.length} certificate(s) issued`);
  });
  return created.map(id => getCertById(id)!).filter(Boolean);
}

/** Exam certificates with an email that haven't been sent yet. */
export function unsentCertificates(examId: number, limit: number): CertRow[] {
  const ids = db()
    .prepare(`SELECT id FROM certificates WHERE exam_id = ? AND status = 'valid' AND email <> '' AND emailed_at IS NULL ORDER BY id LIMIT ?`)
    .all(examId, limit) as { id: number }[];
  return ids.map(r => getCertById(r.id)!).filter(Boolean);
}

export function unsentCount(examId: number): number {
  const r = db()
    .prepare(`SELECT COUNT(*) AS n FROM certificates WHERE exam_id = ? AND status = 'valid' AND email <> '' AND emailed_at IS NULL`)
    .get(examId) as { n: number };
  return Number(r.n);
}
