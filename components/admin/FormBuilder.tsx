'use client';

import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import Link from 'next/link';
import StudentForm from '@/components/forms/StudentForm';
import CopyLink from './CopyLink';
import { BLANK_THANKS, DEFAULT_THANKS, hasOptions, KIND_LABEL, MAX_QUESTIONS, QUESTION_TYPES, slugify, template, type DatesMode, type FormDef, type FormKind, type ProgrammeMode, type Question, type QuestionType } from '@/lib/forms';

type Draft = Omit<FormDef, 'maxResponses' | 'status'> & { maxResponses: string; accepting: boolean };
type Saved = FormDef & { id: number };

const KINDS: FormKind[] = ['workshop', 'internship', 'course', 'blank'];
const NAME_LABEL = { workshop: 'Workshop name', internship: 'Internship programme', course: 'Course name', blank: '' };
const PROGRAMME_MODES: [ProgrammeMode, string, string][] = [['same', 'Same for everyone', 'You type one name'], ['pick', 'Student picks from my list', 'For more than one']];
const DATES_MODES: [DatesMode, string, string][] = [
  ['same', 'Same for everyone', 'One batch, one set of dates'],
  ['student', 'Student enters their dates', 'Joined on different days'],
  ['later', 'I’ll add them later', 'You fill them in Responses'],
];
const addName = (list: string[], raw: string) => {
  const name = raw.replace(/\s+/g, ' ').trim();
  return name && !list.some(x => x.toLowerCase() === name.toLowerCase()) ? [...list, name] : list;
};
const TYPE_NAME = Object.fromEntries(QUESTION_TYPES) as Record<QuestionType, string>;

const newId = () => `q${Math.random().toString(36).slice(2, 10)}`;

function toDraft(f: Saved | null): Draft {
  if (f) {
    const { status, maxResponses, ...rest } = f;
    return { ...rest, maxResponses: String(maxResponses), accepting: status !== 'closed' };
  }
  return {
    slug: '', title: '', description: '', kind: 'workshop', programme: '', programmeMode: 'same', programmes: [], college: '', startDate: '', endDate: '', datesMode: 'same',
    questions: template('workshop'), thanks: DEFAULT_THANKS, onePerEmail: true, autoEmail: true, consent: true, closesOn: '', maxResponses: '500', accepting: true,
  };
}

export default function FormBuilder({ form: initial, responses, siteUrl }: { form: Saved | null; responses: number; siteUrl: string }) {
  const [form, setForm] = useState(initial);
  const [d, setD] = useState<Draft>(() => toDraft(initial));
  const [open, setOpen] = useState('');
  const [touched, setTouched] = useState(!!initial);
  const [ownSlug, setOwnSlug] = useState(!!initial);
  const [checked, setChecked] = useState<{ slug: string; free: boolean } | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState(false);
  const [drag, setDrag] = useState('');
  const [dirty, setDirty] = useState(false);
  const [newName, setNewName] = useState(''); // typed in the programme list but not added yet

  const host = siteUrl.replace(/^https?:\/\//, '');
  const slug = slugify(d.slug);
  const live = form && form.status !== 'draft' ? form : null;
  const programmes = d.programmeMode === 'pick' ? addName(d.programmes, newName) : d.programmes;
  const hasEmail = d.questions.some(q => q.role === 'email');

  function patch(p: Partial<Draft>) {
    setDirty(true);
    setD(v => ({ ...v, ...p }));
  }
  const text = (k: 'title' | 'slug' | 'description' | 'programme' | 'college' | 'startDate' | 'endDate' | 'thanks' | 'closesOn' | 'maxResponses') => ({
    value: d[k],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => patch({ [k]: e.target.value }),
    ...(errors[k] ? { 'aria-invalid': true as const } : {}),
  });
  const err = (k: string) => (errors[k] ? <div className="err">{errors[k]}</div> : null);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  function leave(url: string) {
    flushSync(() => setDirty(false)); // no "unsaved changes" warning
    window.location.assign(url);
  }

  // Check that the link name is free, shortly after typing stops.
  const formId = form?.id ?? 0;
  useEffect(() => {
    if (slug.length < 3) return;
    const ctrl = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/admin/forms?slug=${encodeURIComponent(slug)}&id=${formId}`, { signal: ctrl.signal });
        if (res.ok) setChecked(await res.json());
      } catch { /* typing continued */ }
    }, 350);
    return () => { clearTimeout(timer); ctrl.abort(); };
  }, [slug, formId]);

  function chooseKind(kind: FormKind) {
    let questions = template(kind);
    if (touched) {
      // Keep the admin's own questions and only add what the certificate needs.
      const missing = questions.filter(q => q.role && q.role !== 'roll' && kind !== 'blank' && !d.questions.some(x => x.role === q.role));
      const used = new Set(d.questions.map(q => q.id));
      questions = [...missing.map(q => (used.has(q.id) ? { ...q, id: newId() } : q)), ...d.questions];
    }
    const standard = d.thanks === DEFAULT_THANKS || d.thanks === BLANK_THANKS;
    patch({ kind, questions, thanks: standard ? (kind === 'blank' ? BLANK_THANKS : DEFAULT_THANKS) : d.thanks });
  }

  function chooseProgrammeMode(programmeMode: ProgrammeMode) {
    // Carry over what was typed, so switching doesn't lose it.
    patch(programmeMode === 'pick' ? { programmeMode, programmes: addName(d.programmes, d.programme) } : { programmeMode, programme: d.programme || d.programmes[0] || '' });
  }
  function addProgramme() {
    patch({ programmes });
    setNewName('');
  }

  function setQuestions(questions: Question[]) {
    setTouched(true);
    patch({ questions });
  }
  const change = (id: string, p: Partial<Question>) => setQuestions(d.questions.map(q => (q.id === id ? { ...q, ...p } : q)));
  function changeType(q: Question, type: QuestionType) {
    const options = hasOptions(type) && !q.options.length ? ['Option 1', 'Option 2'] : q.options;
    change(q.id, { type, options, role: type === 'email' && !hasEmail ? 'email' : q.role });
  }
  function move(id: string, to: number) {
    const from = d.questions.findIndex(q => q.id === id);
    if (from < 0 || to < 0 || to >= d.questions.length || from === to) return;
    const list = [...d.questions];
    list.splice(to, 0, ...list.splice(from, 1));
    setQuestions(list);
  }
  function add() {
    const id = newId();
    setQuestions([...d.questions, { id, label: '', help: '', type: 'text', required: false, options: [] }]);
    setOpen(id);
    setTimeout(() => document.getElementById(`qb-${id}`)?.focus(), 0);
  }

  async function save(asDraft: boolean) {
    setBusy(true);
    setMessage(null);
    const status = asDraft ? 'draft' : d.accepting ? 'open' : 'closed';
    let res: Response;
    try {
      res = await fetch(form ? `/api/admin/forms/${form.id}` : '/api/admin/forms', {
        method: form ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...d, programmes, status, maxResponses: Number(d.maxResponses) }),
      });
    } catch {
      setBusy(false);
      return setMessage({ ok: false, text: 'No connection. Nothing was saved. Please try again.' });
    }
    const json = await res.json().catch(() => ({}));
    setBusy(false);
    if (res.status === 401) return leave('/admin/login');
    if (!res.ok) {
      setErrors(json.errors ?? {});
      setMessage({ ok: false, text: json.message ?? 'Could not save.' });
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setDirty(false);
    setErrors({});
    setForm(json.form);
    setD(toDraft(json.form));
    setNewName('');
    setTouched(true);
    setOwnSlug(true);
    setMessage({ ok: true, text: status === 'draft' ? 'Saved as draft. Students can’t open it yet.' : status === 'closed' ? 'Saved. The form is not accepting responses.' : live ? 'Saved. Changes are live.' : 'Published! Share the link or the QR code with students.' });
    if (!form) window.history.replaceState(null, '', `/admin/forms/${json.form.id}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function remove() {
    if (!form || !window.confirm('Delete this form? This can’t be undone.')) return;
    const res = await fetch(`/api/admin/forms/${form.id}`, { method: 'DELETE' });
    if (res.ok) return leave('/admin/forms');
    setMessage({ ok: false, text: (await res.json().catch(() => ({}))).message ?? 'Could not delete the form.' });
  }

  const toggle = (label: string, on: boolean, set: (v: boolean) => void, disabled = false) => (
    <div className="fm-row">
      {label}
      <button type="button" role="switch" aria-checked={on} aria-label={label} className="fm-sw" disabled={disabled} onClick={() => set(!on)} />
    </div>
  );

  return (
    <div>
      <div className="adm-hd">
        <div>
          <div className="sub"><Link href="/admin/forms">Forms</Link> › {form ? form.title : 'New form'}</div>
          <h1>{form ? 'Edit form' : 'Create a form'}</h1>
        </div>
        <div className="adm-btns">
          {form && <Link className="btn" href={`/admin/forms/${form.id}/responses`}>Responses ({responses})</Link>}
          <button className="btn" type="button" onClick={() => setPreview(true)}>Preview</button>
          {!live && <button className="btn" type="button" disabled={busy} onClick={() => save(true)}>Save draft</button>}
          <button className="btn p" type="button" disabled={busy} onClick={() => save(false)}>{live ? 'Save changes' : 'Publish & get link'}</button>
        </div>
      </div>
      {message && <div className={`alert ${message.ok ? 'good' : 'bad'}`} role="status" style={{ margin: '0 0 14px' }}>{message.text}</div>}

      <div className="fm-grid">
        <div>
          <section className="card">
            <h2 className="fm-h">1. What is this form for?</h2>
            <div className="seg fm-kinds" role="group" aria-label="Form type">
              {KINDS.map(k => <button key={k} type="button" aria-pressed={d.kind === k} disabled={responses > 0 && d.kind !== k} onClick={() => d.kind !== k && chooseKind(k)}>{KIND_LABEL[k]}</button>)}
            </div>
            {responses > 0 && <div className="hint">The type can’t change after students have answered.</div>}
            {d.kind === 'blank' && <div className="hint">A blank form only collects answers. It doesn’t create certificates.</div>}
          </section>

          <section className="card">
            <h2 className="fm-h">2. Form title and link</h2>
            <label className="lb" htmlFor="fm-title">Title students see</label>
            <input id="fm-title" className="in" maxLength={120} placeholder="e.g. Python Workshop – Student Details" {...text('title')} onChange={e => patch({ title: e.target.value, ...(ownSlug ? {} : { slug: slugify(e.target.value) }) })} />
            {err('title')}
            <label className="lb" htmlFor="fm-slug">Link name (you choose)</label>
            <div className="fm-link">
              <span>{host}/f/</span>
              <input id="fm-slug" maxLength={80} placeholder="abc-college-python" autoComplete="off" spellCheck={false} {...text('slug')}
                onChange={e => { setOwnSlug(true); patch({ slug: e.target.value.toLowerCase().replace(/\s/g, '-') }); }} onBlur={() => slug !== d.slug && patch({ slug })} />
              {slug.length >= 3 && slug !== form?.slug && checked?.slug === slug && <em className={checked.free ? '' : 'no'}>{checked.free ? '✓ Available' : '✕ Already used'}</em>}
            </div>
            {err('slug')}
            {live && slug !== live.slug && <div className="err">The old link and any printed QR code will stop working after you save.</div>}
            <label className="lb" htmlFor="fm-desc">Note for students <span style={{ fontWeight: 500 }}>(optional)</span></label>
            <textarea id="fm-desc" className="in plain fm-short" rows={2} maxLength={1000} {...text('description')} />
          </section>

          {d.kind !== 'blank' && (
            <section className="card">
              <h2 className="fm-h">3. Certificate details <span>· printed on the certificate</span></h2>
              <h3 className="fm-h3" id="fm-pm">{NAME_LABEL[d.kind]}</h3>
              <div className="seg fm-modes two" role="group" aria-labelledby="fm-pm">
                {PROGRAMME_MODES.map(([m, label, help]) => <button key={m} type="button" aria-pressed={d.programmeMode === m} onClick={() => d.programmeMode !== m && chooseProgrammeMode(m)}>{label}<small>{help}</small></button>)}
              </div>
              {d.programmeMode === 'same' ? (
                <div className="fm-under">
                  <input id="fm-prog" className="in" aria-label={NAME_LABEL[d.kind]} maxLength={160} {...text('programme')} />
                  {err('programme')}
                </div>
              ) : (
                <div className="fm-under">
                  {d.programmes.length > 0 && (
                    <ul className="fm-names">
                      {d.programmes.map(name => <li key={name}>{name}<button type="button" aria-label={`Remove ${name}`} onClick={() => patch({ programmes: d.programmes.filter(x => x !== name) })}>✕</button></li>)}
                    </ul>
                  )}
                  <div className="fm-addname">
                    <input className="in" aria-label="Add a name to the list" placeholder="Type a name and press Enter" maxLength={160} value={newName} {...(errors.programmes ? { 'aria-invalid': true as const } : {})}
                      onChange={e => { setDirty(true); setNewName(e.target.value); }} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addProgramme(); } }} />
                    <button type="button" className="btn" disabled={!newName.trim()} onClick={addProgramme}>+ Add</button>
                  </div>
                  {err('programmes')}
                </div>
              )}

              <h3 className="fm-h3 line" id="fm-dm">{d.kind === 'workshop' ? 'Workshop dates' : 'Start and end dates'}</h3>
              <div className="seg fm-modes" role="group" aria-labelledby="fm-dm">
                {DATES_MODES.map(([m, label, help]) => <button key={m} type="button" aria-pressed={d.datesMode === m} onClick={() => d.datesMode !== m && patch({ datesMode: m })}>{label}<small>{help}</small></button>)}
              </div>
              {d.datesMode === 'student' && <div className="fm-note">“Start date” and “{d.kind === 'workshop' ? 'Last day' : 'End date'}” will appear as questions on the form. You check them before creating certificates.</div>}
              {d.datesMode === 'later' && <div className="fm-note">Students won’t see any dates. Add them in Responses before creating certificates.</div>}
              {d.datesMode === 'same' && <div className="f2">
                <div>
                  <label className="lb" htmlFor="fm-start">{d.kind === 'workshop' ? 'Workshop date' : 'Start date'}</label>
                  <input id="fm-start" type="date" className="in" {...text('startDate')} />
                  {err('startDate')}
                </div>
                <div>
                  <label className="lb" htmlFor="fm-end">{d.kind === 'workshop' ? <>Last day <span style={{ fontWeight: 500 }}>(blank for one day)</span></> : 'End date'}</label>
                  <input id="fm-end" type="date" className="in" {...text('endDate')} />
                  {err('endDate')}
                </div>
              </div>}

              <div className="fm-line">
                <label className="lb" htmlFor="fm-col" style={{ marginTop: 0 }}>{d.kind === 'workshop' ? 'College' : 'College or batch'} <span style={{ fontWeight: 500 }}>(optional, not printed)</span></label>
                <input id="fm-col" className="in" maxLength={160} {...text('college')} />
                <div className="hint">Students see this under the form title.</div>
              </div>
            </section>
          )}

          <section className="card">
            <h2 className="fm-h">{d.kind === 'blank' ? 3 : 4}. Questions for students <span>· drag to reorder, click to edit</span></h2>
            {d.questions.map((q, i) => {
              const isOpen = open === q.id;
              const locked = q.role === 'name' && d.kind !== 'blank';
              const fixedReq = q.role === 'name' || (q.role === 'email' && d.onePerEmail);
              return (
                <div key={q.id} className={`fm-q${isOpen ? ' on' : ''}${drag === q.id ? ' drag' : ''}`}
                  onDragOver={e => { if (drag) { e.preventDefault(); move(drag, i); } }} onDrop={e => { e.preventDefault(); setDrag(''); }}>
                  <div className="fm-qr">
                    <i draggable aria-hidden="true" title="Drag to reorder"
                      onDragStart={e => { setDrag(q.id); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', q.id); }} onDragEnd={() => setDrag('')}>⠿</i>
                    <button type="button" className="fm-qn" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? '' : q.id)}>
                      <b>{q.label || 'New question'}</b>
                      {d.kind !== 'blank' && (q.role === 'name' || q.role === 'role') && <span className="fm-cert">ON CERTIFICATE</span>}
                      <small>{hasOptions(q.type) ? q.options.filter(Boolean).join(', ') : q.help || (q.role === 'email' && d.kind !== 'blank' ? 'The certificate is sent here' : q.type === 'phone' ? '10 digits' : '')}</small>
                    </button>
                    <span className="ty">{TYPE_NAME[q.type]}</span>
                    <button type="button" className={`rq${q.required || fixedReq ? '' : ' no'}`} disabled={fixedReq} aria-label={`${q.label || 'Question'}: ${q.required || fixedReq ? 'required' : 'optional'}`} onClick={() => change(q.id, { required: !q.required })}>{q.required || fixedReq ? 'Required' : 'Optional'}</button>
                    <button type="button" className="rm" disabled={locked} aria-label={`Remove ${q.label || 'question'}`} title={locked ? 'The certificate needs the name' : 'Remove'} onClick={() => setQuestions(d.questions.filter(x => x.id !== q.id))}>✕</button>
                  </div>
                  {isOpen && (
                    <div className="fm-qe">
                      <div className="f2">
                        <div>
                          <label className="lb" htmlFor={`qb-${q.id}`}>Question</label>
                          <input id={`qb-${q.id}`} className="in" maxLength={160} value={q.label} onChange={e => change(q.id, { label: e.target.value })} />
                        </div>
                        <div>
                          <label className="lb" htmlFor={`qt-${q.id}`}>Answer type</label>
                          <select id={`qt-${q.id}`} className="in" value={q.type} disabled={q.role === 'name' || q.role === 'email'} onChange={e => changeType(q, e.target.value as QuestionType)}>
                            {QUESTION_TYPES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                          </select>
                        </div>
                      </div>
                      <label className="lb" htmlFor={`qh-${q.id}`}>Help text <span style={{ fontWeight: 500 }}>(optional)</span></label>
                      <input id={`qh-${q.id}`} className="in" maxLength={200} value={q.help} onChange={e => change(q.id, { help: e.target.value })} />
                      {hasOptions(q.type) && (
                        <>
                          <label className="lb" htmlFor={`qo-${q.id}`}>Choices, one per line</label>
                          <textarea id={`qo-${q.id}`} className="in plain" rows={5} value={q.options.join('\n')} onChange={e => change(q.id, { options: e.target.value.split('\n') })} />
                        </>
                      )}
                      <div className="adm-btns" style={{ marginTop: 12 }}>
                        <button type="button" className="btn sm" disabled={i === 0} onClick={() => move(q.id, i - 1)}>↑ Move up</button>
                        <button type="button" className="btn sm" disabled={i === d.questions.length - 1} onClick={() => move(q.id, i + 1)}>↓ Move down</button>
                        <button type="button" className="btn sm" onClick={() => setOpen('')}>Done</button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
            {err('questions')}
            <button type="button" className="fm-add" disabled={d.questions.length >= MAX_QUESTIONS} onClick={add}>+ Add question</button>
          </section>
        </div>

        <aside>
          <section className="card">
            <h2 className="fm-h">Share</h2>
            {live ? (
              <>
                <div className="fm-share">
                  {/* eslint-disable-next-line @next/next/no-img-element -- made on request for signed-in staff */}
                  <img src={`/api/admin/forms/${live.id}/qr?v=${encodeURIComponent(live.slug)}`} alt="QR code of the form link" width={112} height={112} />
                  <div>
                    <CopyLink url={`${siteUrl}/f/${live.slug}`} />
                    <a className="btn sm" target="_blank" rel="noreferrer" href={`https://wa.me/?text=${encodeURIComponent(`${live.title}\nPlease fill in your details: ${siteUrl}/f/${live.slug}`)}`}>WhatsApp</a>
                    <a className="btn sm" href={`/api/admin/forms/${live.id}/qr`} download={`qr-${live.slug}.png`}>Download QR</a>
                  </div>
                </div>
                <div className="hint" style={{ marginTop: 10 }}><a className="btn link" href={`/f/${live.slug}`} target="_blank" rel="noreferrer">Open the form ↗</a></div>
              </>
            ) : <p className="sub" style={{ margin: 0 }}>The link and QR code appear here after you publish.</p>}
          </section>
          <section className="card">
            <h2 className="fm-h">Settings</h2>
            {toggle('Accept responses', d.accepting, accepting => patch({ accepting }))}
            {toggle('One response per email', d.onePerEmail && hasEmail, onePerEmail => patch({ onePerEmail }), !hasEmail)}
            {d.kind !== 'blank' && toggle('Email certificates automatically', d.autoEmail && hasEmail, autoEmail => patch({ autoEmail }), !hasEmail)}
            {toggle('Ask for consent', d.consent, consent => patch({ consent }))}
            <div className="fm-row"><label htmlFor="fm-close">Close on</label><input id="fm-close" type="date" className="in" {...text('closesOn')} /></div>
            {err('closesOn')}
            <div className="fm-row"><label htmlFor="fm-max">Maximum responses</label><input id="fm-max" className="in" inputMode="numeric" {...text('maxResponses')} /></div>
            {err('maxResponses')}
            {d.kind !== 'blank' && d.autoEmail && hasEmail && <div className="hint">Each student gets their PDF when you press Create certificates.</div>}
            <div className="hint">The form stays open until the end of the closing day.</div>
          </section>
          <section className="card">
            <h2 className="fm-h"><label htmlFor="fm-thanks">Thank-you message</label></h2>
            <textarea id="fm-thanks" className="in plain" rows={3} maxLength={400} {...text('thanks')} />
          </section>
          {form && responses === 0 && <button type="button" className="btn sm d" onClick={remove}>Delete this form</button>}
        </aside>
      </div>

      {preview && (
        <div className="dim center" onMouseDown={e => e.target === e.currentTarget && setPreview(false)} onKeyDown={e => e.key === 'Escape' && setPreview(false)}>
          <div className="fm-pv" role="dialog" aria-modal="true" aria-label="Preview">
            <div className="fm-pvh"><b>Preview · nothing is saved</b><button type="button" className="btn sm" autoFocus onClick={() => setPreview(false)}>Close</button></div>
            <StudentForm preview form={{ ...d, programmes, slug, questions: d.questions.map(q => ({ ...q, options: q.options.map(o => o.trim()).filter(Boolean) })) }} />
          </div>
        </div>
      )}
    </div>
  );
}
