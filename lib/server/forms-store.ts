// Student detail forms, their responses, and turning checked responses into certificates.
import { db, logActivity, transaction } from './db';
import { create as createCertificate, getById as getCertById, suggestId, type CertRow } from './certificates-store';
import {
  BLANK_THANKS, checkAnswer, DEFAULT_THANKS, hasOptions, KIND_LABEL, MAX_QUESTIONS, QUESTION_TYPES, slugify, validDay,
  type FormDef, type FormKind, type Question, type QuestionRole,
} from '../forms';

export type Form = FormDef & { id: number; createdAt: string; updatedAt: string; createdBy: string };
export type Answer = { id: string; label: string; value: string };
export type FormResponse = {
  id: number;
  name: string;
  email: string;
  answers: Answer[];
  status: 'new' | 'rejected' | 'issued';
  certificateId: number | null;
  certId: string | null;
  emailedAt: string | null;
  createdAt: string;
  /** Why this response needs a look, e.g. "Same roll number". Empty when nothing looks repeated. */
  flag: string;
};

const COLS = `id, slug, title, description, kind, programme, college, start_date AS startDate, end_date AS endDate, questions,
  thanks, status, one_per_email AS onePerEmail, consent, closes_on AS closesOn, max_responses AS maxResponses,
  created_at AS createdAt, updated_at AS updatedAt, created_by AS createdBy`;
type Raw = Omit<Form, 'questions' | 'onePerEmail' | 'consent'> & { questions: string; onePerEmail: number; consent: number };
const toForm = (r: Raw): Form => ({ ...r, questions: JSON.parse(r.questions), onePerEmail: !!r.onePerEmail, consent: !!r.consent });

const str = (v: unknown, max: number) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '');
const TYPES = new Set(QUESTION_TYPES.map(t => t[0]));
const ROLES: QuestionRole[] = ['name', 'email', 'role', 'roll'];

export function slugTaken(slug: string, exceptId = 0): boolean {
  return !!db().prepare('SELECT 1 FROM forms WHERE slug = ? AND id <> ?').get(slug, exceptId);
}

function readQuestions(b: Record<string, unknown>, kind: FormKind, errors: Record<string, string>): Question[] {
  const questions: Question[] = [];
  const ids = new Set<string>();
  const roles = new Set<string>();
  const list = Array.isArray(b.questions) ? b.questions.slice(0, MAX_QUESTIONS + 1) : [];
  if (list.length > MAX_QUESTIONS) errors.questions = `A form can have ${MAX_QUESTIONS} questions at most.`;
  for (const item of list as Record<string, unknown>[]) {
    if (!item || typeof item !== 'object') continue;
    const qid = str(item.id, 24);
    const label = str(item.label, 160);
    const type = TYPES.has(item.type as Question['type']) ? (item.type as Question['type']) : 'text';
    const options = hasOptions(type)
      ? [...new Set((Array.isArray(item.options) ? item.options : []).map(o => str(o, 80).replace(/;/g, ',')).filter(Boolean))].slice(0, 60)
      : [];
    const role = ROLES.find(r => r === item.role && !roles.has(r));
    if (!/^[a-z0-9]{1,24}$/.test(qid) || ids.has(qid)) {
      errors.questions = 'Something is wrong with a question. Remove it and add it again.';
      continue;
    }
    if (!label) errors.questions = 'Every question needs a name.';
    else if (hasOptions(type) && options.length < 2) errors.questions = `Add at least two choices to “${label}”.`;
    ids.add(qid);
    if (role) roles.add(role);
    questions.push({
      id: qid,
      label,
      help: str(item.help, 200),
      options,
      type: role === 'email' ? 'email' : role === 'name' ? 'text' : type,
      required: role === 'name' || (role === 'email' && b.onePerEmail === true) || item.required === true,
      ...(role ? { role } : {}),
    });
  }
  if (!questions.length) errors.questions = 'Add at least one question.';
  else if (kind !== 'blank' && !roles.has('name')) errors.questions = 'Keep the Full name question: it is printed on the certificate.';
  return questions;
}

/** Checks what the admin typed. Drafts may be unfinished; an open form must have everything a certificate needs. */
export function validateForm(b: Record<string, unknown>, id = 0): { value?: FormDef; errors: Record<string, string> } {
  const errors: Record<string, string> = {};
  const kind = (['workshop', 'internship', 'course', 'blank'] as FormKind[]).find(k => k === b.kind) ?? 'blank';
  const status = (['draft', 'open', 'closed'] as const).find(s => s === b.status) ?? 'draft';
  const title = str(b.title, 120);
  if (title.length < 3) errors.title = 'Give the form a title.';
  const slug = slugify(str(b.slug, 80));
  if (slug.length < 3) errors.slug = 'Choose a link name with at least 3 letters or numbers.';
  else if (slugTaken(slug, id)) errors.slug = 'Another form already uses this link name.';
  const questions = readQuestions(b, kind, errors);

  const programme = str(b.programme, 160);
  const startDate = str(b.startDate, 10), endDate = str(b.endDate, 10), closesOn = str(b.closesOn, 10);
  if (startDate && !validDay(startDate)) errors.startDate = 'Pick a date.';
  if (endDate && !validDay(endDate)) errors.endDate = 'Pick a date.';
  else if (startDate && endDate && endDate < startDate) errors.endDate = 'The end date is before the start date.';
  if (closesOn && !validDay(closesOn)) errors.closesOn = 'Pick a date.';
  if (status === 'open' && kind !== 'blank') {
    if (!programme) errors.programme = `Enter the ${KIND_LABEL[kind].toLowerCase()} name. It is printed on the certificate.`;
    if (!startDate) errors.startDate ??= 'Pick the date. It is printed on the certificate.';
    if (kind !== 'workshop' && !endDate) errors.endDate ??= 'Pick the end date. It is printed on the certificate.';
  }
  const maxResponses = Number(b.maxResponses);
  if (!Number.isInteger(maxResponses) || maxResponses < 1 || maxResponses > 5000) errors.maxResponses = '1 to 5000.';
  if (Object.keys(errors).length) return { errors };
  return {
    errors,
    value: {
      slug, title, kind, status, questions, programme, startDate, endDate, closesOn, maxResponses,
      description: typeof b.description === 'string' ? b.description.trim().slice(0, 1000) : '',
      college: str(b.college, 160),
      thanks: str(b.thanks, 400) || (kind === 'blank' ? BLANK_THANKS : DEFAULT_THANKS),
      onePerEmail: b.onePerEmail === true,
      consent: b.consent === true,
    },
  };
}

export function getForm(id: number): Form | null {
  const r = db().prepare(`SELECT ${COLS} FROM forms WHERE id = ?`).get(id) as Raw | undefined;
  return r ? toForm(r) : null;
}
export function getFormBySlug(slug: string): Form | null {
  const r = db().prepare(`SELECT ${COLS} FROM forms WHERE slug = ?`).get(slug) as Raw | undefined;
  return r ? toForm(r) : null;
}

export function listForms(): (Form & { responses: number; fresh: number; issued: number })[] {
  const rows = db()
    .prepare(
      `SELECT ${COLS},
        (SELECT COUNT(*) FROM form_responses r WHERE r.form_id = forms.id) AS responses,
        (SELECT COUNT(*) FROM form_responses r WHERE r.form_id = forms.id AND r.status = 'new') AS fresh,
        (SELECT COUNT(*) FROM form_responses r WHERE r.form_id = forms.id AND r.status = 'issued') AS issued
       FROM forms ORDER BY CASE status WHEN 'open' THEN 0 WHEN 'draft' THEN 1 ELSE 2 END, updated_at DESC`,
    )
    .all() as (Raw & { responses: number; fresh: number; issued: number })[];
  return rows.map(r => ({ ...toForm(r), responses: r.responses, fresh: r.fresh, issued: r.issued }));
}

const args = (f: FormDef) => [
  f.slug, f.title, f.description, f.kind, f.programme, f.college, f.startDate, f.endDate, JSON.stringify(f.questions), f.thanks,
  f.status, f.onePerEmail ? 1 : 0, f.consent ? 1 : 0, f.closesOn, f.maxResponses,
];

export function createForm(f: FormDef, actor: string): Form {
  const info = db()
    .prepare(
      `INSERT INTO forms (slug, title, description, kind, programme, college, start_date, end_date, questions, thanks, status,
        one_per_email, consent, closes_on, max_responses, created_by, updated_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(...args(f), actor, actor);
  logActivity(actor, 'created form', `${f.title} (/f/${f.slug})`);
  return getForm(Number(info.lastInsertRowid))!;
}

export function updateForm(id: number, f: FormDef, actor: string): Form {
  db()
    .prepare(
      `UPDATE forms SET slug = ?, title = ?, description = ?, kind = ?, programme = ?, college = ?, start_date = ?, end_date = ?,
        questions = ?, thanks = ?, status = ?, one_per_email = ?, consent = ?, closes_on = ?, max_responses = ?,
        updated_by = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = ?`,
    )
    .run(...args(f), actor, id);
  logActivity(actor, 'edited form', `${f.title} (${f.status})`);
  return getForm(id)!;
}

/** Only a form nobody has filled in can be deleted. */
export function deleteForm(form: Form, actor: string): boolean {
  if (db().prepare('SELECT 1 FROM form_responses WHERE form_id = ?').get(form.id)) return false;
  db().prepare('DELETE FROM forms WHERE id = ?').run(form.id);
  logActivity(actor, 'deleted form', form.title);
  return true;
}

export function responseCount(formId: number): number {
  return (db().prepare(`SELECT COUNT(*) AS n FROM form_responses WHERE form_id = ? AND status <> 'rejected'`).get(formId) as { n: number }).n;
}

/** Why a form can't be filled in now, or '' when it is open (dates are India time). */
export function closedReason(f: Form): '' | 'closed' | 'full' {
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
  if (f.status !== 'open' || (f.closesOn && f.closesOn < today)) return 'closed';
  return responseCount(f.id) >= f.maxResponses ? 'full' : '';
}

// ---------- Responses ----------

function readAnswers(form: Form, raw: Record<string, unknown>) {
  const errors: Record<string, string> = {};
  const answers: Answer[] = form.questions.map(q => {
    const { value, error } = checkAnswer(q, raw[q.id]);
    if (error) errors[q.id] = error;
    return { id: q.id, label: q.label, value };
  });
  const of = (role: QuestionRole) => answers.find(a => a.id === form.questions.find(q => q.role === role)?.id)?.value ?? '';
  return { answers, errors, name: of('name'), email: of('email') };
}

const emailUsed = (formId: number, email: string, exceptId = 0) =>
  !!db().prepare(`SELECT 1 FROM form_responses WHERE form_id = ? AND email = ? AND status <> 'rejected' AND id <> ?`).get(formId, email, exceptId);

type Submitted = { ok: true } | { ok: false; errors: Record<string, string>; message: string };

/** Saves a student's answers. Runs without a pause, so two submissions can't slip past the checks together. */
export function submit(form: Form, raw: Record<string, unknown>, consent: boolean): Submitted {
  const { answers, errors, name, email } = readAnswers(form, raw);
  if (form.consent && !consent) errors.consent = 'Please tick this box to continue.';
  if (Object.keys(errors).length) return { ok: false, errors, message: 'Please check the marked questions.' };
  if (form.onePerEmail && email && emailUsed(form.id, email)) {
    const q = form.questions.find(x => x.role === 'email')!;
    return { ok: false, errors: { [q.id]: 'This email was already used for this form.' }, message: 'We already have details for this email. To correct them, contact InfySkill.' };
  }
  db()
    .prepare('INSERT INTO form_responses (form_id, name, email, answers, consent) VALUES (?, ?, ?, ?, ?)')
    .run(form.id, name, email, JSON.stringify(answers), consent ? 1 : 0);
  return { ok: true };
}

type RawResponse = Omit<FormResponse, 'answers' | 'flag'> & { answers: string };

/** Newest first. Later entries that repeat an earlier one are flagged (rejected entries don't count). */
export function listResponses(form: Form): FormResponse[] {
  const rows: FormResponse[] = (
    db()
      .prepare(
        `SELECT r.id, r.name, r.email, r.answers, r.status, r.certificate_id AS certificateId, c.cert_id AS certId,
          c.emailed_at AS emailedAt, r.created_at AS createdAt
         FROM form_responses r LEFT JOIN certificates c ON c.id = r.certificate_id WHERE r.form_id = ? ORDER BY r.id`,
      )
      .all(form.id) as RawResponse[]
  ).map(r => ({ ...r, answers: JSON.parse(r.answers) as Answer[], flag: '' }));

  const squash = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}@]/gu, '');
  const answer = (id: string) => (r: FormResponse) => r.answers.find(a => a.id === id)?.value ?? '';
  const checks: [string, (r: FormResponse) => string][] = [['Same email', r => r.email]];
  for (const q of form.questions) {
    if (q.role === 'roll') checks.push([`Same ${q.label.toLowerCase()}`, answer(q.id)]);
    if (q.type === 'phone') checks.push(['Same mobile', answer(q.id)]);
  }
  checks.push(['Same name', r => r.name]);
  for (const [label, get] of checks) {
    const seen = new Set<string>();
    for (const r of rows) {
      const key = squash(get(r));
      if (!key || r.status === 'rejected') continue;
      if (seen.has(key) && r.status === 'new' && !r.flag) r.flag = label;
      seen.add(key);
    }
  }
  return rows.reverse();
}

function response(formId: number, id: number) {
  return db().prepare('SELECT id, name, email, answers, status FROM form_responses WHERE form_id = ? AND id = ?').get(formId, id) as
    | { id: number; name: string; email: string; answers: string; status: FormResponse['status'] }
    | undefined;
}

/** A staff correction (for example a spelling mistake). Not possible once the certificate exists. */
export function editResponse(form: Form, id: number, raw: Record<string, unknown>, actor: string): { errors?: Record<string, string>; message?: string } {
  const r = response(form.id, id);
  if (!r) return { message: 'This response no longer exists.' };
  if (r.status === 'issued') return { message: 'The certificate is already created. Correct it in Certificates.' };
  const { answers, errors, name, email } = readAnswers(form, raw);
  if (Object.keys(errors).length) return { errors, message: 'Please check the marked answers.' };
  // Answers to questions that were removed from the form later are kept.
  const kept = (JSON.parse(r.answers) as Answer[]).filter(a => !answers.some(x => x.id === a.id));
  db().prepare('UPDATE form_responses SET name = ?, email = ?, answers = ? WHERE id = ?').run(name, email, JSON.stringify([...answers, ...kept]), id);
  logActivity(actor, 'corrected a response', `${form.title}: ${name || `#${id}`}`);
  return {};
}

/** Reject or bring back responses. Ones that already have a certificate are left alone. */
export function setResponses(form: Form, ids: number[], status: 'new' | 'rejected', actor: string): number {
  return transaction(() => {
    const stmt = db().prepare(`UPDATE form_responses SET status = ? WHERE id = ? AND form_id = ? AND status NOT IN ('issued', ?)`);
    const n = ids.reduce((sum, id) => sum + Number(stmt.run(status, id, form.id, status).changes), 0);
    if (n) logActivity(actor, status === 'rejected' ? 'rejected' : 'restored', `${n} response(s) in ${form.title}`);
    return n;
  });
}

export function deleteResponse(form: Form, id: number, actor: string): boolean {
  const done = Number(db().prepare(`DELETE FROM form_responses WHERE id = ? AND form_id = ? AND status <> 'issued'`).run(id, form.id).changes) > 0;
  if (done) logActivity(actor, 'deleted a response', form.title);
  return done;
}

const DEFAULT_ROLE = { workshop: 'Participant', internship: 'Intern', course: 'Student' };
const dmy = (iso: string) => iso.split('-').reverse().join('/');

/** Creates one certificate per chosen response, all or nothing. Rejected and finished responses are skipped. */
export function issueCertificates(form: Form, ids: number[], actor: string): { issued: number; skipped: number; error?: string } {
  const type = form.kind;
  if (type === 'blank') return { issued: 0, skipped: 0, error: 'This is a blank form, so it doesn’t create certificates.' };
  if (!form.programme || !form.startDate || (type !== 'workshop' && !form.endDate)) {
    return { issued: 0, skipped: 0, error: 'Edit the form and add the name and dates first. They are printed on the certificate.' };
  }
  const duration = form.endDate && form.endDate !== form.startDate ? `${dmy(form.startDate)} to ${dmy(form.endDate)}` : dmy(form.startDate);
  const year = Number((form.endDate || form.startDate).slice(0, 4));
  const roleId = form.questions.find(q => q.role === 'role')?.id;
  return transaction(() => {
    let issued = 0;
    const mark = db().prepare(`UPDATE form_responses SET status = 'issued', certificate_id = ? WHERE id = ?`);
    const unique = [...new Set(ids)].sort((a, b) => a - b);
    for (const id of unique) {
      const r = response(form.id, id);
      if (!r || r.status !== 'new' || !r.name) continue;
      const role = (JSON.parse(r.answers) as Answer[]).find(a => a.id === roleId)?.value;
      const cert = createCertificate(
        { certId: suggestId(type, year), name: r.name, programme: form.programme, type, designation: (role || DEFAULT_ROLE[type]).slice(0, 60), duration, link: '', email: r.email },
        actor,
        'form',
      );
      mark.run(cert.id, id);
      issued++;
    }
    if (issued) logActivity(actor, 'created', `${issued} certificate(s) from the form ${form.title}`);
    return { issued, skipped: unique.length - issued };
  });
}

const UNSENT = `FROM form_responses r JOIN certificates c ON c.id = r.certificate_id
  WHERE r.form_id = ? AND c.status = 'valid' AND c.email <> '' AND c.emailed_at IS NULL`;

/** Certificates of this form not emailed yet, after the given one (so a bad address can't hold up the rest). */
export function unsentFormCertificates(formId: number, after: number, limit: number): CertRow[] {
  const ids = db().prepare(`SELECT c.id ${UNSENT} AND c.id > ? ORDER BY c.id LIMIT ?`).all(formId, after, limit) as { id: number }[];
  return ids.map(r => getCertById(r.id)!);
}
export function unsentFormCount(formId: number): number {
  return (db().prepare(`SELECT COUNT(*) AS n ${UNSENT}`).get(formId) as { n: number }).n;
}
