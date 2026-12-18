'use client';

import { useRef, useState } from 'react';
import LogoImage from '@/components/LogoImage';
import { checkAnswer, dateErrors, day, DETAIL, detailQuestions, PROGRAMME_LABEL, subtitle, type FormDef, type Question } from '@/lib/forms';
import { whatsappLink } from '@/lib/site';

export type PublicForm = Pick<FormDef, 'slug' | 'title' | 'description' | 'kind' | 'programme' | 'programmeMode' | 'programmes' | 'college' | 'startDate' | 'endDate' | 'datesMode' | 'questions' | 'consent' | 'thanks'>;
export type AnswerValue = string | string[];

const AUTOFILL: Partial<Record<Question['type'], string>> = { email: 'email', phone: 'tel-national' };

/** The input for one question. Also used when staff correct a response. */
export function QuestionInput({ q, value, onChange, invalid, idPrefix = 'sf' }: { q: Question; value: AnswerValue; onChange: (v: AnswerValue) => void; invalid?: boolean; idPrefix?: string }) {
  const id = `${idPrefix}-${q.id}`;
  const text = typeof value === 'string' ? value : '';
  const common = {
    id,
    className: 'in',
    'aria-invalid': invalid || undefined,
    'aria-required': q.required || undefined,
    'aria-describedby': invalid ? `${id}-err` : q.help ? `${id}-help` : undefined,
  };
  if (q.type === 'radio' || q.type === 'checkbox') {
    const picked = Array.isArray(value) ? value : value ? [value] : [];
    return (
      <div className="sf-opts">
        {q.options.map((o, i) => (
          <label key={o}>
            <input
              id={i === 0 ? id : undefined}
              type={q.type}
              name={id}
              checked={picked.includes(o)}
              onChange={e => onChange(q.type === 'radio' ? o : e.target.checked ? [...picked, o] : picked.filter(x => x !== o))}
            />
            {o}
          </label>
        ))}
      </div>
    );
  }
  if (q.type === 'select') {
    return (
      <select {...common} value={text} onChange={e => onChange(e.target.value)}>
        <option value="">Choose…</option>
        {q.options.map(o => <option key={o}>{o}</option>)}
      </select>
    );
  }
  if (q.type === 'long') return <textarea {...common} className="in plain" rows={3} maxLength={2000} placeholder={q.required ? undefined : 'Optional'} value={text} onChange={e => onChange(e.target.value)} />;
  return (
    <input
      {...common}
      type={q.type === 'email' ? 'email' : q.type === 'phone' ? 'tel' : q.type === 'date' ? 'date' : 'text'}
      inputMode={q.type === 'number' ? 'decimal' : undefined}
      maxLength={200}
      max={q.type === 'date' ? '9999-12-31' : undefined} // keeps the year to 4 digits
      autoComplete={idPrefix === 'sf' ? (q.role === 'name' ? 'name' : AUTOFILL[q.type]) : 'off'}
      autoCapitalize={q.type === 'email' ? 'none' : q.role === 'name' ? 'words' : undefined}
      placeholder={q.required ? undefined : 'Optional'}
      value={text}
      onChange={e => onChange(e.target.value)}
    />
  );
}

/** The page students fill in on their phone. In preview nothing is sent. */
export default function StudentForm({ form, preview = false }: { form: PublicForm; preview?: boolean }) {
  const [answers, setAnswers] = useState<Record<string, AnswerValue>>({});
  const [consent, setConsent] = useState(false);
  const [trap, setTrap] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  const role = (r: Question['role']) => {
    const q = form.questions.find(x => x.role === r);
    const v = q ? answers[q.id] : '';
    return typeof v === 'string' ? v.trim().replace(/\s+/g, ' ') : '';
  };
  const certificate = form.kind !== 'blank';
  const sub = subtitle(form);
  const one = (id: string) => (typeof answers[id] === 'string' ? (answers[id] as string) : '');
  // The student's own programme and dates come just before the role, or at the end.
  const details = detailQuestions(form);
  const at = form.questions.findIndex(q => q.role === 'role');
  const questions = at < 0 ? [...form.questions, ...details] : [...form.questions.slice(0, at), ...details, ...form.questions.slice(at)];

  function show(found: Record<string, string>, text: string) {
    setErrors(found);
    setMessage(text);
    const first = questions.find(q => found[q.id])?.id ?? (found.consent ? 'consent' : '');
    if (first) {
      const el = box.current?.querySelector<HTMLElement>(`#sf-${CSS.escape(first)}`);
      el?.focus({ preventScroll: true });
      el?.scrollIntoView({ block: 'center' });
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    const found: Record<string, string> = dateErrors(one(DETAIL.start), one(DETAIL.end));
    for (const q of questions) {
      const { error } = checkAnswer(q, answers[q.id]);
      if (error) found[q.id] = error;
    }
    if (form.consent && !consent) found.consent = 'Please tick this box to continue.';
    if (Object.keys(found).length) return show(found, 'Please check the marked questions.');
    setErrors({});
    setMessage('');
    if (!preview) {
      setBusy(true);
      try {
        const res = await fetch(`/api/forms/${form.slug}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ answers, consent, website: trap }),
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok) return show(json.errors ?? {}, json.message ?? 'We could not save your details. Please try again.');
      } catch {
        return setMessage('No internet connection. Your answers are still here. Please try again.');
      } finally {
        setBusy(false);
      }
    }
    setDone(true);
    if (!preview) window.scrollTo({ top: 0 });
  }

  if (done) {
    const [start, end] = [one(DETAIL.start), one(DETAIL.end)];
    const rows = [
      ['Name', role('name')],
      ['Email', role('email')],
      [PROGRAMME_LABEL[form.kind], form.programmeMode === 'pick' ? one(DETAIL.programme) : certificate ? form.programme : ''],
      ['Dates', start && (end && end !== start ? `${day(start)} – ${day(end)}` : day(start))],
    ].filter(r => r[1]);
    return (
      <div className="sf">
        <div className="sf-logo"><LogoImage height={44} /></div>
        <div className="sf-done" role="status">
          <div className="t" aria-hidden="true">✓</div>
          <h1>Details received</h1>
          <p>{form.thanks}</p>
          {rows.length > 0 && <dl>{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
          <p className="sm">Something wrong? <a href={whatsappLink(`Hello InfySkill, I need to correct my details in the form "${form.title}".`)} target="_blank" rel="noopener noreferrer">Contact InfySkill on WhatsApp</a>.</p>
          {preview && <button type="button" className="sf-go" onClick={() => setDone(false)}>Back to the form</button>}
        </div>
      </div>
    );
  }

  function question(q: Question) {
    const choice = q.type === 'radio' || q.type === 'checkbox';
    const Wrap = choice ? 'fieldset' : 'div';
    const star = q.required ? <s aria-hidden="true"> *</s> : null;
    return (
      <Wrap className="sf-q" key={q.id}>
        {choice ? <legend className="lb">{q.label}{star}</legend> : <label className="lb" htmlFor={`sf-${q.id}`}>{q.label}{star}</label>}
        {q.help && <div className="sf-help" id={`sf-${q.id}-help`}>{q.help}</div>}
        <QuestionInput q={q} value={answers[q.id] ?? ''} invalid={!!errors[q.id]} onChange={v => {
          setAnswers(a => ({ ...a, [q.id]: v }));
          if (errors[q.id]) setErrors(x => ({ ...x, [q.id]: '' }));
        }} />
        {errors[q.id] && <div className="sf-err" id={`sf-${q.id}-err`}>{errors[q.id]}</div>}
        {certificate && q.role === 'name' && role('name') && (
          <div className="sf-nm">On your certificate: <b>{role('name').toUpperCase()}</b><br />Please check the spelling.</div>
        )}
      </Wrap>
    );
  }

  return (
    <div className="sf" ref={box}>
      <div className="sf-logo"><LogoImage height={44} /></div>
      <header className="sf-ban">
        <h1>{form.title || 'Form title'}</h1>
        {sub && <p>{sub}</p>}
      </header>
      <form className="sf-bd" onSubmit={submit} noValidate>
        {form.description && <p className="sf-desc">{form.description}</p>}
        {questions.map(q => {
          if (q.id === DETAIL.end) return null; // shown beside the start date
          if (q.id !== DETAIL.start) return question(q);
          return (
            <div key={q.id}>
              <div className="sf-two">{question(q)}{question(questions.find(x => x.id === DETAIL.end)!)}</div>
              {form.kind !== 'course' && <div className="sf-help" style={{ margin: '6px 0 0' }}>{form.kind === 'workshop' ? 'Leave the last day empty for a one-day workshop' : 'As given in your offer letter'}</div>}
            </div>
          );
        })}
        <div className="sf-trap" aria-hidden="true">
          <label>Website <input tabIndex={-1} autoComplete="off" value={trap} onChange={e => setTrap(e.target.value)} /></label>
        </div>
        {form.consent && (
          <>
            <label className="sf-ck">
              <input id="sf-consent" type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)} />
              <span>{certificate ? 'I agree that InfySkill may use these details to issue my certificate.' : 'I agree that InfySkill may store and use these details.'}</span>
            </label>
            {errors.consent && <div className="sf-err">{errors.consent}</div>}
          </>
        )}
        {message && <div className="sf-msg" role="alert">{message}</div>}
        <button className="sf-go" disabled={busy}>{busy ? 'Sending…' : 'Submit details'}</button>
      </form>
    </div>
  );
}
