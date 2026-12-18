// Student detail forms (/f/link-name): question types, templates and answer checks.
// Shared by the admin builder, the public page and the server.

export type FormKind = 'workshop' | 'internship' | 'course' | 'blank';
export type QuestionType = 'text' | 'long' | 'email' | 'phone' | 'number' | 'date' | 'select' | 'radio' | 'checkbox';
/** What the answer is used for: printed on the certificate, where it is sent, or to spot repeated entries. */
export type QuestionRole = 'name' | 'email' | 'role' | 'roll';
export type Question = { id: string; label: string; help: string; type: QuestionType; required: boolean; options: string[]; role?: QuestionRole };

/** Programme: one name for everyone, or the student picks from the admin's list. */
export type ProgrammeMode = 'same' | 'pick';
/** Dates: one set for everyone, typed by each student, or added by staff in Responses. */
export type DatesMode = 'same' | 'student' | 'later';

export type FormDef = {
  slug: string;
  title: string;
  description: string;
  kind: FormKind;
  programme: string;
  programmeMode: ProgrammeMode;
  programmes: string[];
  college: string;
  startDate: string; // YYYY-MM-DD or ''
  endDate: string;
  datesMode: DatesMode;
  questions: Question[];
  thanks: string;
  status: 'draft' | 'open' | 'closed';
  onePerEmail: boolean;
  /** Email each certificate as soon as it is created. */
  autoEmail: boolean;
  consent: boolean;
  closesOn: string;
  maxResponses: number;
};

export const KIND_LABEL: Record<FormKind, string> = { workshop: 'Workshop', internship: 'Internship', course: 'Course', blank: 'Blank form' };
export const QUESTION_TYPES: [QuestionType, string][] = [
  ['text', 'Short text'], ['long', 'Long text'], ['email', 'Email'], ['phone', 'Mobile'], ['number', 'Number'],
  ['date', 'Date'], ['select', 'Dropdown'], ['radio', 'Single choice'], ['checkbox', 'Checkboxes'],
];
export const hasOptions = (t: QuestionType) => t === 'select' || t === 'radio' || t === 'checkbox';
export const MAX_QUESTIONS = 30;
export const BLANK_THANKS = 'Thank you! We have received your details.';
export const DEFAULT_THANKS = 'Thank you! We will check your details and then issue your certificate.';

const q = (id: string, label: string, type: QuestionType, required = true, extra: Partial<Question> = {}): Question => ({ id, label, help: '', type, required, options: [], ...extra });
const NAME = q('name', 'Full name', 'text', true, { role: 'name', help: 'As it should appear on the certificate' });
const EMAIL_Q = q('email', 'Email', 'email', true, { role: 'email' });
const PHONE = q('phone', 'Mobile number', 'phone');
const ROLL = q('roll', 'Roll number', 'text', true, { role: 'roll' });
const BRANCH = q('branch', 'Branch', 'select', true, { options: ['CSE', 'ECE', 'EEE', 'Mechanical', 'Civil', 'Other'] });
const YEAR = q('year', 'Year', 'select', true, { options: ['1st year', '2nd year', '3rd year', '4th year'] });

export function template(kind: FormKind): Question[] {
  const list: Record<FormKind, Question[]> = {
    workshop: [NAME, EMAIL_Q, PHONE, ROLL, BRANCH, YEAR],
    internship: [NAME, EMAIL_Q, PHONE, q('college', 'College', 'text'), q('role', 'Internship role', 'text', true, { role: 'role', help: 'For example: Python Developer' })],
    course: [NAME, EMAIL_Q, PHONE, q('college', 'College or company', 'text', false)],
    blank: [q('q1', 'Question 1', 'text')],
  };
  return list[kind].map(x => ({ ...x, options: [...x.options] }));
}

export const slugify = (s: string) =>
  s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60).replace(/-+$/, '');

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const isDay = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s)) && new Date(s).toISOString().startsWith(s);
export const validDay = isDay;

export const PROGRAMME_LABEL: Record<FormKind, string> = { workshop: 'Workshop', internship: 'Internship programme', course: 'Course', blank: '' };
export const MAX_PROGRAMMES = 60;
/** Their ids can't clash with the admin's questions, which only use letters and numbers. */
export const DETAIL = { programme: '_programme', start: '_start', end: '_end' } as const;

/** The certificate details asked for each student. Staff also see "added later" dates, and may leave details empty for now. */
export function detailQuestions(f: Pick<FormDef, 'kind' | 'programmeMode' | 'programmes' | 'datesMode'>, staff = false, current = ''): Question[] {
  if (f.kind === 'blank') return [];
  const list: Question[] = [];
  if (f.programmeMode === 'pick' && f.programmes.length) {
    // A name that was taken off the list later stays valid for the student who picked it.
    const options = current && !f.programmes.includes(current) ? [current, ...f.programmes] : f.programmes;
    list.push(q(DETAIL.programme, PROGRAMME_LABEL[f.kind], 'select', !staff, { options }));
  }
  if (f.datesMode === 'student' || (staff && f.datesMode === 'later')) {
    list.push(q(DETAIL.start, 'Start date', 'date', !staff), q(DETAIL.end, f.kind === 'workshop' ? 'Last day' : 'End date', 'date', !staff && f.kind !== 'workshop'));
  }
  return list;
}

/** Problems with one student's dates, by question id. Empty dates are not a problem here. */
export function dateErrors(start: string, end: string): Record<string, string> {
  const errors: Record<string, string> = {};
  const bad = (d: string) => d && (!isDay(d) || d < '2000' || d >= '2100');
  if (bad(start)) errors[DETAIL.start] = 'Check the year of this date.';
  if (bad(end)) errors[DETAIL.end] = 'Check the year of this date.';
  else if (start && end && end < start) errors[DETAIL.end] = 'The end date is before the start date.';
  return errors;
}

/** What still has to be filled in before a certificate can be created, or ''. */
export function missingDetail(kind: FormKind, programme: string, start: string, end: string): string {
  if (kind === 'blank') return '';
  if (!programme) return 'Programme missing';
  return !start || (kind !== 'workshop' && !end) ? 'Dates missing' : '';
}

/** Checks one answer. Returns the clean value, or a message for the student. */
export function checkAnswer(question: Question, raw: unknown): { value: string; error?: string } {
  if (question.type === 'checkbox') {
    const picked = (Array.isArray(raw) ? raw : []).filter((v): v is string => typeof v === 'string');
    const value = question.options.filter(o => picked.includes(o)).join('; ');
    return !value && question.required ? { value, error: 'Choose at least one.' } : { value };
  }
  const text = typeof raw === 'string' ? raw : '';
  const value = question.type === 'long' ? text.trim().slice(0, 2000) : text.replace(/\s+/g, ' ').trim().slice(0, 200);
  if (!value) return question.required ? { value, error: hasOptions(question.type) ? 'Choose one.' : 'Please fill this in.' } : { value };
  if (question.role === 'name') {
    // The certificate fonts only have English (Latin) letters.
    if (!/^[\p{Script=Latin}\s.'’-]+$/u.test(value)) return { value, error: 'Use English letters only, as it should be printed on the certificate.' };
    if (value.replace(/[^\p{L}]/gu, '').length < 2) return { value, error: 'Enter your full name.' };
    if (value.length > 80) return { value, error: 'This name is too long (80 letters at most).' };
  }
  switch (question.type) {
    case 'email':
      return EMAIL_RE.test(value) ? { value: value.toLowerCase() } : { value, error: 'Enter a valid email, like name@gmail.com.' };
    case 'phone': {
      const digits = value.replace(/[\s()-]/g, '').replace(/^(\+91|91(?=\d{10}$)|0(?=\d{10}$))/, '');
      return /^[6-9]\d{9}$/.test(digits) ? { value: digits } : { value, error: 'Enter a 10-digit mobile number.' };
    }
    case 'number':
      return /^-?\d+(\.\d+)?$/.test(value) ? { value } : { value, error: 'Enter a number.' };
    case 'date':
      return isDay(value) ? { value } : { value, error: 'Pick a date.' };
    case 'select':
    case 'radio':
      return question.options.includes(value) ? { value } : { value, error: 'Choose one from the list.' };
    default:
      return { value };
  }
}

export const day = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
/** "ABC College · 18 Dec 2026" under the form title. */
export function subtitle(f: Pick<FormDef, 'college' | 'startDate' | 'endDate' | 'datesMode'>): string {
  const dates = f.datesMode === 'same' && f.startDate ? (f.endDate && f.endDate !== f.startDate ? `${day(f.startDate)} – ${day(f.endDate)}` : day(f.startDate)) : '';
  return [f.college, dates].filter(Boolean).join(' · ');
}
