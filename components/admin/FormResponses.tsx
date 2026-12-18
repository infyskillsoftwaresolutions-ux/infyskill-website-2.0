'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { QuestionInput, type AnswerValue } from '@/components/forms/StudentForm';
import CopyLink from './CopyLink';
import { when } from './bits';
import { DETAIL, detailQuestions, PROGRAMME_LABEL, type FormDef, type Question } from '@/lib/forms';
import type { FormResponse } from '@/lib/server/forms-store';

type Props = {
  form: { id: number } & Pick<FormDef, 'title' | 'slug' | 'kind' | 'questions' | 'programmeMode' | 'programmes' | 'datesMode'>;
  initial: FormResponse[];
  unsent: number;
  mailReady: boolean;
  siteUrl: string;
};
type Filter = 'all' | 'new' | 'check' | 'issued' | 'rejected';
const FILTERS: [Filter, string][] = [['all', 'All'], ['new', 'New'], ['check', 'Need checking'], ['issued', 'Certificates created'], ['rejected', 'Rejected']];
const group = (r: FormResponse): Filter => (r.status === 'new' ? (r.flag || r.missing ? 'check' : 'new') : r.status);
const PAGE = 100;
type Reply = Promise<{ ok: boolean; json: { message?: string; errors?: Record<string, string> } }>;
type Post = (body: unknown) => Reply;
type PostDates = (dates: { startDate: string; endDate: string }) => Reply;

export default function FormResponses({ form, initial, unsent, mailReady, siteUrl }: Props) {
  const [rows, setRows] = useState(initial);
  const [left, setLeft] = useState(unsent);
  const [picked, setPicked] = useState<Set<number>>(new Set());
  const [filter, setFilter] = useState<Filter>('all');
  const [find, setFind] = useState('');
  const [limit, setLimit] = useState(PAGE);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const sending = useRef(false); // stops a double click before the buttons are disabled
  const [dating, setDating] = useState<number[]>([]); // students whose dates are being set together
  const [edit, setEdit] = useState<FormResponse | null>(null);

  const certificates = form.kind !== 'blank';
  const picks = certificates && form.programmeMode === 'pick';
  const ownDates = certificates && form.datesMode !== 'same';
  const hasName = form.questions.some(q => q.role === 'name');
  const hasEmail = form.questions.some(q => q.role === 'email');
  // Name and email have their own columns; a few more answers fit, the rest are under Edit.
  const extra = form.questions
    .filter(q => q.role !== 'name' && q.role !== 'email' && q.type !== 'long')
    .sort((a, b) => Number(a.type === 'phone') - Number(b.type === 'phone'))
    .slice(0, hasName ? Math.max(0, 2 - Number(picks) - Number(ownDates)) : 4);
  const answer = (r: FormResponse, id: string) => r.answers.find(a => a.id === id)?.value ?? '';
  const count = (f: Filter) => (f === 'all' ? rows.length : rows.filter(r => group(r) === f).length);

  const needle = find.trim().toLowerCase();
  const shown = rows.filter(r => (filter === 'all' || group(r) === filter) && (!needle || r.answers.some(a => a.value.toLowerCase().includes(needle)) || r.programme.toLowerCase().includes(needle) || r.certId?.toLowerCase().includes(needle)));
  const visible = shown.slice(0, limit);
  const selectable = shown.filter(r => r.status === 'new' && !r.flag);
  const allOn = selectable.length > 0 && selectable.every(r => picked.has(r.id));
  const chosen = rows.filter(r => picked.has(r.id));
  const fresh = chosen.filter(r => r.status === 'new').length;
  const ready = chosen.filter(r => r.status === 'new' && !r.missing).length;
  const rejected = chosen.filter(r => r.status === 'rejected').length;

  async function post(path: string, body: unknown) {
    try {
      const res = await fetch(`/api/admin/forms/${form.id}/${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      if (res.status === 401) window.location.assign('/admin/login');
      const json = await res.json().catch(() => ({}));
      if (json.responses) setRows(json.responses);
      if (typeof json.unsent === 'number') setLeft(json.unsent);
      return { ok: res.ok, json };
    } catch {
      return { ok: false, json: { message: 'No connection. Please try again.' } };
    }
  }

  async function act(action: 'certificates' | 'reject' | 'restore') {
    if (sending.current) return;
    sending.current = true;
    setBusy(true);
    setMsg(null);
    const ids = chosen.filter(r => r.status === (action === 'restore' ? 'rejected' : 'new') && !(action === 'certificates' && r.missing)).map(r => r.id);
    const { ok, json } = await post('responses', { action, ids });
    sending.current = false;
    setBusy(false);
    setMsg({ ok, text: json.message ?? 'Something went wrong. Please try again.' });
    // Students left out because something is missing stay selected, ready for “Set dates”.
    if (ok) setPicked(new Set(action === 'certificates' ? chosen.filter(r => r.missing).map(r => r.id) : []));
  }

  async function emailAll() {
    if (sending.current) return;
    sending.current = true;
    setBusy(true);
    setMsg(null);
    const { ok, json } = await post('email-certificates', {});
    sending.current = false;
    setBusy(false);
    if (!ok) setMsg({ ok: false, text: json.message ?? 'Could not start. Please try again.' });
  }

  // While emails go out in the background, refresh the list every few seconds.
  const going = rows.filter(r => r.emailState === 'queued' || r.emailState === 'sending').length;
  const failed = rows.filter(r => r.emailState === 'failed' && !r.emailedAt).length;
  useEffect(() => {
    if (!going) return;
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/admin/forms/${form.id}/responses`);
        if (!res.ok) return;
        const json = await res.json();
        setRows(json.responses);
        setLeft(json.unsent);
      } catch {
        setRows(r => [...r]); // offline for a moment: try again
      }
    }, 3000);
    return () => clearTimeout(timer);
  }, [going, rows, form.id]);

  const toggle = (id: number) => setPicked(p => {
    const next = new Set(p);
    if (!next.delete(id)) next.add(id);
    return next;
  });

  return (
    <div>
      <div className="adm-hd">
        <div>
          <div className="sub"><Link href="/admin/forms">Forms</Link> › {form.title}</div>
          <h1>Responses</h1>
          <p className="sub">{siteUrl.replace(/^https?:\/\//, '')}/f/{form.slug}</p>
        </div>
        <div className="adm-btns">
          <Link className="btn" href={`/admin/forms/${form.id}`}>Edit form</Link>
          <CopyLink url={`${siteUrl}/f/${form.slug}`} small={false} />
          <a className="btn" href={`/api/admin/forms/${form.id}/export`} download>Download for Excel</a>
        </div>
      </div>

      <div className="fm-kp">
        <div><b>{rows.length}</b>Responses</div>
        <div><b>{count('new')}</b>New</div>
        <div><b>{count('check')}</b>Need checking</div>
        {certificates ? <div><b>{count('issued')}</b>Certificates created</div> : <div><b>{count('rejected')}</b>Rejected</div>}
      </div>

      {msg && <div className={`alert ${msg.ok ? 'good' : 'bad'}`} role="status" style={{ margin: '0 0 14px' }}>{msg.text}</div>}
      {going > 0 && <div className="fm-note" role="status" style={{ margin: '0 0 14px' }}>Sending {going} certificate email{going === 1 ? '' : 's'}… You can leave this page.</div>}
      {left > going && (
        <div className="note-warn">
          <span>{left - going} certificate{left - going === 1 ? '' : 's'} not emailed yet.{failed > 0 && ` ${failed} could not be sent: check the email address, then try again.`}{!mailReady && ' Email isn’t set up on the server yet.'}</span>
          <button className="btn p sm" disabled={busy || !mailReady} onClick={emailAll}>{failed > 0 ? 'Try again' : 'Email certificates'}</button>
        </div>
      )}

      {rows.length === 0 ? (
        <div className="card"><p className="sub" style={{ padding: '18px 0', textAlign: 'center' }}>No responses yet. Share the link or QR code with students, then refresh this page.</p></div>
      ) : (
        <>
          <div className="tools">
            <div className="search"><span aria-hidden="true">🔎</span><input aria-label="Search responses" placeholder="Search name, email, roll number…" value={find} onChange={e => { setFind(e.target.value); setLimit(PAGE); }} /></div>
            {FILTERS.filter(([f]) => f === 'all' || count(f) > 0).map(([f, label]) => <button key={f} className="chip" aria-pressed={filter === f} onClick={() => { setFilter(f); setLimit(PAGE); }}>{label} {count(f)}</button>)}
          </div>
          <div className="card fm-tbl">
            <div className="tbl-wrap">
              <table>
                <thead>
                  <tr>
                    <th><input type="checkbox" aria-label="Select all new responses" title="Selects all new responses. Repeated ones are left out so you can check them." checked={allOn} disabled={!selectable.length}
                      onChange={() => setPicked(p => { const n = new Set(p); selectable.forEach(r => (allOn ? n.delete(r.id) : n.add(r.id))); return n; })} /></th>
                    {hasName && <th>Name</th>}
                    {hasEmail && <th>Email</th>}
                    {picks && <th>{PROGRAMME_LABEL[form.kind]}</th>}
                    {ownDates && <><th>Start date</th><th>End date</th></>}
                    {extra.map(q => <th key={q.id}>{q.label}</th>)}
                    <th>Submitted</th><th>Status</th>
                    {certificates && <th>Certificate ID</th>}
                    <th aria-label="Edit" />
                  </tr>
                </thead>
                <tbody>
                  {visible.map(r => (
                    <tr key={r.id}>
                      <td><input type="checkbox" aria-label={`Select ${r.name || `response ${r.id}`}`} checked={picked.has(r.id)} disabled={r.status === 'issued'} onChange={() => toggle(r.id)} /></td>
                      {hasName && <td><span className="nm">{r.name || '—'}</span></td>}
                      {hasEmail && <td>{r.email || '—'}</td>}
                      {picks && <td>{r.programme || '—'}</td>}
                      {ownDates && (r.status === 'new' && r.missing && !r.startDate && !r.endDate
                        ? <QuickDates name={r.name} post={d => post('responses', { action: 'dates', ids: [r.id], ...d })} onSaved={(ok, text) => setMsg({ ok, text })} />
                        : <><td className="fm-d">{r.startText || '—'}</td><td className="fm-d">{r.endText || '—'}</td></>)}
                      {extra.map(q => <td key={q.id}>{answer(r, q.id) || '—'}</td>)}
                      <td className="cl" style={{ whiteSpace: 'nowrap' }} suppressHydrationWarning>{when(r.createdAt)}</td>
                      <td>
                        {r.status === 'issued' ? <span className="fm-tg done">Certificate created</span>
                          : r.status === 'rejected' ? <span className="fm-tg rj">Rejected</span>
                          : r.flag || r.missing ? <>{r.flag && <span className="fm-tg chk">{r.flag}</span>} {r.missing && <span className="fm-tg chk">{r.missing}</span>}</> : <span className="fm-tg new">New</span>}
                        {r.emailedAt ? <div className="cl">Emailed</div> : r.emailState === 'failed' ? <div className="cl" style={{ color: 'var(--r)' }}>Email failed</div> : r.emailState ? <div className="cl">Sending…</div> : null}
                      </td>
                      {certificates && <td className="id">{r.certId ?? ''}</td>}
                      <td><button className="btn link" onClick={() => setEdit(r)}>{r.status === 'issued' ? 'View' : 'Edit'}</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {shown.length === 0 && <p className="sub" style={{ padding: 18, textAlign: 'center' }}>Nothing matches.</p>}
          </div>
          {shown.length > limit && <div className="pg"><span>Showing {limit} of {shown.length}</span><button className="btn sm" onClick={() => setLimit(n => n + PAGE)}>Show more</button></div>}
        </>
      )}

      {chosen.length > 0 && (
        <div className="fm-bar" role="region" aria-label="Selected students">
          {chosen.length} {chosen.length === 1 ? 'student' : 'students'} selected
          <button className="btn gh sp" onClick={() => setPicked(new Set())}>Clear</button>
          {rejected > 0 && <button className="btn gh" disabled={busy} onClick={() => act('restore')}>Restore {rejected}</button>}
          {fresh > 0 && <button className="btn gh" disabled={busy} onClick={() => act('reject')}>Reject</button>}
          {ownDates && fresh > 0 && <button className="btn gh" disabled={busy} onClick={() => setDating(chosen.filter(r => r.status === 'new').map(r => r.id))}>Set dates for selected</button>}
          {certificates && fresh > 0 && <button className="btn p" disabled={busy || !ready} onClick={() => act('certificates')}>{busy ? 'Working…' : `Create ${ready} certificate${ready === 1 ? '' : 's'}`}</button>}
          {certificates && fresh > ready && <small>{fresh - ready} can’t be created yet: programme or dates missing.</small>}
        </div>
      )}

      {dating.length > 0 && (
        <SetDates count={dating.length} replaces={rows.filter(r => dating.includes(r.id) && r.startDate).length} oneDay={form.kind === 'workshop'}
          post={d => post('responses', { action: 'dates', ids: dating, ...d })} onClose={text => { setDating([]); if (text) setMsg({ ok: true, text }); }} />
      )}
      {edit && <EditResponse key={edit.id} questions={[...form.questions, ...detailQuestions(form, true, edit.programme)]} row={edit} post={body => post('responses', body)} onClose={text => { setEdit(null); if (text) setMsg({ ok: true, text }); }} />}
    </div>
  );
}

/** Two date boxes in the table, for a student whose dates are still missing. */
function QuickDates({ name, post, onSaved }: { name: string; post: PostDates; onSaved: (ok: boolean, text: string) => void }) {
  const [startDate, setStart] = useState('');
  const [endDate, setEnd] = useState('');
  const [busy, setBusy] = useState(false);
  async function save() {
    setBusy(true);
    const { ok, json } = await post({ startDate, endDate });
    setBusy(false);
    onSaved(ok, json.message ?? 'Could not save.');
  }
  return (
    <>
      <td><input type="date" className="in fm-qd" max="9999-12-31" aria-label={`Start date of ${name}`} value={startDate} onChange={e => setStart(e.target.value)} /></td>
      <td><span className="fm-qds">
        <input type="date" className="in fm-qd" max="9999-12-31" aria-label={`End date of ${name}`} value={endDate} onChange={e => setEnd(e.target.value)} />
        {startDate && <button className="btn p sm" disabled={busy} onClick={save}>Save</button>}
      </span></td>
    </>
  );
}

/** The same dates for several students at once. */
function SetDates({ count, replaces, oneDay, post, onClose }: { count: number; replaces: number; oneDay: boolean; post: PostDates; onClose: (text?: string) => void }) {
  const [startDate, setStart] = useState('');
  const [endDate, setEnd] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const { ok, json } = await post({ startDate, endDate });
    setBusy(false);
    if (ok) return onClose(json.message);
    setMessage(json.message ?? 'Could not save.');
  }
  return (
    <div className="dim center" onMouseDown={e => e.target === e.currentTarget && onClose()} onKeyDown={e => e.key === 'Escape' && onClose()}>
      <form className="dialog" role="dialog" aria-modal="true" aria-labelledby="sd-title" onSubmit={save}>
        <h2 id="sd-title">Set dates for {count} {count === 1 ? 'student' : 'students'}</h2>
        <p className="sub">Printed on each certificate.</p>
        <div className="f2">
          <div><label className="lb" htmlFor="sd-start">Start date</label><input id="sd-start" type="date" className="in" max="9999-12-31" autoFocus value={startDate} onChange={e => setStart(e.target.value)} /></div>
          <div><label className="lb" htmlFor="sd-end">{oneDay ? 'Last day (blank for one day)' : 'End date'}</label><input id="sd-end" type="date" className="in" max="9999-12-31" value={endDate} onChange={e => setEnd(e.target.value)} /></div>
        </div>
        {replaces > 0 && <div className="note-warn" style={{ margin: '14px 0 0' }}>{replaces} of them already {replaces === 1 ? 'has' : 'have'} dates. These will be replaced.</div>}
        {message && <div className="alert bad" role="alert">{message}</div>}
        <div className="adm-btns" style={{ marginTop: 18, justifyContent: 'flex-end' }}>
          <button type="button" className="btn" onClick={() => onClose()}>Cancel</button>
          <button className="btn p" disabled={busy}>Save dates</button>
        </div>
      </form>
    </div>
  );
}

function EditResponse({ questions, row, post, onClose }: { questions: Question[]; row: FormResponse; post: Post; onClose: (text?: string) => void }) {
  const own: Record<string, string> = { [DETAIL.programme]: row.programme, [DETAIL.start]: row.startDate, [DETAIL.end]: row.endDate };
  const [a, setA] = useState<Record<string, AnswerValue>>(() =>
    Object.fromEntries(questions.map(q => {
      const v = own[q.id] ?? row.answers.find(x => x.id === q.id)?.value ?? '';
      return [q.id, q.type === 'checkbox' ? v.split('; ').filter(Boolean) : v];
    })),
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const locked = row.status === 'issued';
  const old = row.answers.filter(x => !questions.some(q => q.id === x.id));

  async function send(body: Record<string, unknown>) {
    setBusy(true);
    const { ok, json } = await post({ ids: [row.id], ...body });
    setBusy(false);
    if (ok) return onClose(json.message);
    setErrors(json.errors ?? {});
    setMessage(json.message ?? 'Could not save.');
  }

  return (
    <div className="dim" onMouseDown={e => e.target === e.currentTarget && onClose()} onKeyDown={e => e.key === 'Escape' && onClose()}>
      <div className="drawer" role="dialog" aria-modal="true" aria-labelledby="fr-title" style={{ position: 'relative' }}>
        <button className="x" autoFocus onClick={() => onClose()} aria-label="Close">✕</button>
        <h2 id="fr-title">{locked ? 'Response' : 'Edit response'}</h2>
        <p className="sub">Submitted {when(row.createdAt)}</p>
        {locked ? (
          <>
            <div className="note-ok">Certificate {row.certId} is created. To correct it, search for this ID in <Link href="/admin/certificates" style={{ textDecoration: 'underline' }}>Certificates</Link>.</div>
            <div style={{ marginTop: 10 }}>{[...row.answers, { id: 'p', label: 'Programme', value: row.programme }, { id: 'd', label: 'Dates', value: [row.startText, row.endText].filter(Boolean).join(' to ') }].map(x => <div className="fm-row" key={x.id}><span>{x.label}</span><b>{x.value || '—'}</b></div>)}</div>
          </>
        ) : (
          <>
            {questions.map(q => (
              <div key={q.id}>
                <label className="lb" htmlFor={`fr-${q.id}`}>{q.label}{q.required ? ' *' : ''}</label>
                <QuestionInput q={q} idPrefix="fr" value={a[q.id]} invalid={!!errors[q.id]} onChange={v => setA(x => ({ ...x, [q.id]: v }))} />
                {errors[q.id] && <div className="err" id={`fr-${q.id}-err`}>{errors[q.id]}</div>}
              </div>
            ))}
            {old.map(x => <div className="fm-row" key={x.id}><span>{x.label}</span><b>{x.value || '—'}</b></div>)}
            {message && <div className="alert bad" role="alert">{message}</div>}
            <div className="foot">
              <button className="btn d" style={{ marginRight: 'auto' }} disabled={busy} onClick={() => window.confirm('Delete this response? This can’t be undone.') && send({ action: 'delete' })}>Delete</button>
              <button className="btn" onClick={() => onClose()}>Cancel</button>
              <button className="btn p" disabled={busy} onClick={() => send({ action: 'edit', answers: a })}>Save</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
