// Student detail forms (/f/link-name): question types, templates and answer checks.
// Shared by the admin builder, the public page and the server.

export type FormKind = 'workshop' | 'internship' | 'course' | 'blank';
export type QuestionType = 'text' | 'long' | 'email' | 'phone' | 'number' | 'date' | 'select' | 'radio' | 'checkbox';
/** What the answer is used for: printed on the certificate, where it is sent, or to spot repeated entries. */
export type QuestionRole = 'name' | 'email' | 'role' | 'roll';
export type Question = { id: string; label: string; help: string; type: QuestionType; required: boolean; options: string[]; role?: QuestionRole };

export type FormDef = {
  slug: string;
  title: string;
  description: string;
  kind: FormKind;
  programme: string;
  college: string;
  startDate: string; // YYYY-MM-DD or ''
  endDate: string;
  questions: Question[];
  thanks: string;
  status: 'draft' | 'open' | 'closed';
  onePerEmail: boolean;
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

const day = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
/** "ABC College · 18 Dec 2026" under the form title. */
export function subtitle(f: Pick<FormDef, 'college' | 'startDate' | 'endDate'>): string {
  const dates = f.startDate ? (f.endDate && f.endDate !== f.startDate ? `${day(f.startDate)} – ${day(f.endDate)}` : day(f.startDate)) : '';
  return [f.college, dates].filter(Boolean).join(' · ');
}
