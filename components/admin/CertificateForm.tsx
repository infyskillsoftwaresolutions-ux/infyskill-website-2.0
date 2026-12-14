'use client';

import { useEffect, useRef, useState } from 'react';
import { TYPE_LABEL } from './bits';

export type Cert = {
  id: number;
  certId: string;
  name: string;
  programme: string;
  type: '' | 'internship' | 'course' | 'workshop' | 'exam';
  designation: string;
  duration: string;
  link: string;
  status: 'valid' | 'revoked';
  revokedReason: string;
  email: string;
  emailedAt: string | null;
  source: string;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  updatedBy: string;
};

type Draft = { certId: string; name: string; programme: string; type: Cert['type']; designation: string; duration: string; link: string; email: string };

const EMPTY: Draft = { certId: '', name: '', programme: '', type: 'internship', designation: 'Intern', duration: '', link: '', email: '' };
const ROLE_FOR: Record<string, string> = { internship: 'Intern', course: 'Student', workshop: 'Participant' };

// Dates are stored the way the sheet has them: "25/08/2026 to 01/12/2026" (or one date).
const DMY = /^(\d{2})\/(\d{2})\/(\d{4})$/;
const toInput = (dmy: string) => (DMY.test(dmy) ? dmy.replace(DMY, '$3-$2-$1') : '');
const fromInput = (ymd: string) => (/^\d{4}-\d{2}-\d{2}$/.test(ymd) ? ymd.split('-').reverse().join('/') : '');
function splitDuration(duration: string): { start: string; end: string } | null {
  if (!duration.trim()) return { start: '', end: '' };
  const parts = duration.trim().split(/\s+to\s+/i);
  if (parts.length > 2 || !parts.every(p => DMY.test(p))) return null;
  return { start: toInput(parts[0]), end: parts[1] ? toInput(parts[1]) : '' };
}

async function send(url: string, method: string, body: unknown) {
  const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const json = await res.json().catch(() => ({}));
  if (res.status === 401) window.location.assign('/admin/login');
  return { ok: res.ok, json };
}

export default function CertificateForm({ cert, onClose, onSaved }: { cert: Cert | null; onClose: () => void; onSaved: (c: Cert, again?: boolean) => void }) {
  const editing = !!cert;
  const [d, setD] = useState<Draft>(cert ? { ...cert } : EMPTY);
  const initialDates = splitDuration(cert?.duration ?? '');
  const [dates, setDates] = useState(initialDates ?? { start: '', end: '' });
  const [freeText, setFreeText] = useState(initialDates === null);
  const [customId, setCustomId] = useState(editing);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [revoke, setRevoke] = useState(false);
  const [reason, setReason] = useState('');
  const [mailing, setMailing] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    nameRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  // New certificates get the next free ID for their type (e.g. INFY-IN-2026-0001) unless typed by hand.
  useEffect(() => {
    if (customId || !d.type) return;
    let live = true;
    fetch(`/api/admin/certificates?suggest=${d.type}`).then(r => r.json()).then(j => live && j.id && setD(x => ({ ...x, certId: j.id }))).catch(() => undefined);
    return () => { live = false; };
  }, [d.type, customId]);

  const set = (k: keyof Draft, v: string) => setD(x => ({ ...x, [k]: v }));
  const duration = freeText ? d.duration : [fromInput(dates.start), fromInput(dates.end)].filter(Boolean).join(' to ');

  async function save(again: boolean) {
    setBusy(true);
    setMessage('');
    setErrors({});
    const errs: Record<string, string> = {};
    if (!freeText && dates.start && dates.end && dates.end < dates.start) errs.duration = 'The end date is before the start date.';
    if (Object.keys(errs).length) { setErrors(errs); setBusy(false); return; }
    const body = { ...d, duration };
    const { ok, json } = editing ? await send(`/api/admin/certificates/${cert!.id}`, 'PATCH', body) : await send('/api/admin/certificates', 'POST', body);
    setBusy(false);
    if (!ok) {
      setErrors(json.errors || {});
      setMessage(json.message || 'Could not save.');
      return;
    }
    onSaved(json.certificate, again);
    if (again) {
      setD(x => ({ ...EMPTY, type: x.type, programme: x.programme, designation: x.designation, certId: '' }));
      setCustomId(false);
      setMessage(`Saved ${json.certificate.certId}. Add the next one.`);
      nameRef.current?.focus();
    }
  }

  async function sendEmail() {
    if (!cert) return;
    if (d.email !== cert.email) return setMessage('Save the new email first, then send.');
    setMailing(true);
    setMessage('');
    const { ok, json } = await send(`/api/admin/certificates/${cert.id}/email`, 'POST', {});
    setMailing(false);
    if (!ok) return setMessage(json.message || 'Could not send the email.');
    setMessage(`Sent to ${cert.email}.`);
    onSaved(json.certificate, true);
  }

  async function changeStatus(status: 'revoked' | 'valid') {
    setBusy(true);
    const { ok, json } = await send(`/api/admin/certificates/${cert!.id}`, 'POST', { status, reason });
    setBusy(false);
    if (!ok) return setMessage(json.message || 'Could not change the status.');
    setRevoke(false);
    onSaved(json.certificate);
  }

  const field = (k: keyof Draft) => ({ 'aria-invalid': errors[k] ? true : undefined, 'aria-describedby': errors[k] ? `e-${k}` : undefined });

  return (
    <div className="dim" onMouseDown={e => e.target === e.currentTarget && onClose()}>
      <div className="drawer" role="dialog" aria-modal="true" aria-labelledby="cf-title" style={{ position: 'relative' }}>
        <button className="x" onClick={onClose} aria-label="Close">✕</button>
        <h2 id="cf-title">{editing ? 'Edit certificate' : 'Add certificate'}</h2>
        <p className="sub">{editing ? 'Changes show on the website straight away.' : 'It can be verified on the website as soon as you save.'}</p>

        {cert?.status === 'revoked' && (
          <div className="revoked-box">⛔ Revoked{cert.revokedReason ? `: “${cert.revokedReason}”` : ''}. The verify page says this certificate is no longer valid.</div>
        )}

        <span className="lb" style={{ display: 'block', fontSize: 12.5, fontWeight: 700, color: '#5b6478', margin: '14px 0 6px' }}>Type</span>
        <div className="seg" role="group" aria-label="Type">
          {(['internship', 'course', 'workshop'] as const).map(t => (
            <button key={t} type="button" aria-pressed={d.type === t} onClick={() => setD(x => ({ ...x, type: t, designation: !editing && Object.values(ROLE_FOR).includes(x.designation) ? ROLE_FOR[t] : x.designation }))}>
              {TYPE_LABEL[t]}
            </button>
          ))}
        </div>
        {errors.type && <div className="err">{errors.type}</div>}

        <label className="lb" htmlFor="cf-name">Full name (as printed on the certificate)</label>
        <input id="cf-name" ref={nameRef} className="in" value={d.name} onChange={e => set('name', e.target.value)} {...field('name')} />
        {errors.name && <div className="err" id="e-name">{errors.name}</div>}

        <div className="f2">
          <div>
            <label className="lb" htmlFor="cf-prog">Programme</label>
            <input id="cf-prog" className="in" value={d.programme} onChange={e => set('programme', e.target.value)} placeholder="e.g. Full Stack Developer" {...field('programme')} />
            {errors.programme && <div className="err" id="e-programme">{errors.programme}</div>}
          </div>
          <div>
            <label className="lb" htmlFor="cf-role">Role</label>
            <input id="cf-role" className="in" value={d.designation} onChange={e => set('designation', e.target.value)} placeholder="Intern" />
          </div>
        </div>

        {freeText ? (
          <>
            <label className="lb" htmlFor="cf-dur">Dates (as text)</label>
            <input id="cf-dur" className="in" value={d.duration} onChange={e => set('duration', e.target.value)} {...field('duration')} />
            <div className="hint">These dates aren’t in DD/MM/YYYY form. <button type="button" className="btn link" onClick={() => { setFreeText(false); setDates({ start: '', end: '' }); }}>Pick dates instead</button></div>
          </>
        ) : (
          <div className="f2">
            <div>
              <label className="lb" htmlFor="cf-start">Start date</label>
              <input id="cf-start" type="date" className="in" value={dates.start} onChange={e => setDates(x => ({ ...x, start: e.target.value }))} {...field('duration')} />
            </div>
            <div>
              <label className="lb" htmlFor="cf-end">End date <span style={{ fontWeight: 500 }}>(blank for one day)</span></label>
              <input id="cf-end" type="date" className="in" value={dates.end} onChange={e => setDates(x => ({ ...x, end: e.target.value }))} />
            </div>
          </div>
        )}
        {errors.duration && <div className="err" id="e-duration">{errors.duration}</div>}

        <label className="lb" htmlFor="cf-link">Certificate file link <span style={{ fontWeight: 500 }}>(optional, e.g. Google Drive)</span></label>
        <input id="cf-link" className="in" value={d.link} onChange={e => set('link', e.target.value)} placeholder="https://drive.google.com/…" {...field('link')} />
        {errors.link && <div className="err" id="e-link">{errors.link}</div>}

        <label className="lb" htmlFor="cf-email">Student email <span style={{ fontWeight: 500 }}>(to send the certificate PDF)</span></label>
        <input id="cf-email" type="email" className="in" value={d.email} onChange={e => set('email', e.target.value)} placeholder="student@example.com" {...field('email')} />
        {errors.email && <div className="err" id="e-email">{errors.email}</div>}

        <div className="idbox">
          {customId ? (
            <div style={{ flex: 1 }}>
              <label htmlFor="cf-id" style={{ fontSize: 12, color: '#5b6478', fontWeight: 600 }}>Certificate ID</label>
              <input id="cf-id" className="in" style={{ fontFamily: 'ui-monospace, Consolas, monospace', marginTop: 4 }} value={d.certId} onChange={e => set('certId', e.target.value.toUpperCase())} {...field('certId')} />
            </div>
          ) : (
            <div style={{ flex: 1 }}><small>Certificate ID (made automatically)</small><span className="v">{d.certId || '…'}</span></div>
          )}
          {!editing && (
            <button type="button" className="btn sm" onClick={() => setCustomId(c => !c)}>{customId ? 'Make it for me' : 'Use my own ID'}</button>
          )}
        </div>
        {errors.certId && <div className="err" id="e-certId">{errors.certId}</div>}
        {editing && <div className="hint">Changing the ID breaks links and QR codes already shared for the old ID.</div>}

        {cert && cert.status === 'valid' && (
          <div className="pdfbox">
            <a className="btn sm" href={`/api/admin/certificates/${cert.id}/pdf?view`} target="_blank" rel="noopener">📄 View PDF</a>
            <a className="btn sm" href={`/api/admin/certificates/${cert.id}/pdf`}>⬇️ Download</a>
            <button type="button" className="btn sm" disabled={mailing || !cert.email} onClick={sendEmail} title={cert.email ? `Send to ${cert.email}` : 'Save a student email first'}>
              {mailing ? 'Sending…' : '✉️ Email certificate'}
            </button>
            <span className="hint" style={{ margin: 0 }}>{cert.emailedAt ? `Emailed ${cert.emailedAt.slice(0, 10)}` : cert.email ? 'Not emailed yet' : 'No email saved'}</span>
          </div>
        )}

        {message && <div className={`alert ${/^(Saved|Sent)/.test(message) ? 'good' : 'bad'}`} role="status">{message}</div>}

        {cert && (
          <div className="meta">
            <span>Added {cert.createdAt.slice(0, 10)}{cert.createdBy ? ` by ${cert.createdBy}` : ''}{cert.source === 'sheet' ? ' (from the Google Sheet)' : ''}</span>
            {cert.updatedBy && cert.updatedAt !== cert.createdAt && <span>Last changed {cert.updatedAt.slice(0, 10)} by {cert.updatedBy}</span>}
          </div>
        )}

        <div className="foot">
          {editing && (cert!.status === 'valid'
            ? <button type="button" className="btn d" style={{ marginRight: 'auto' }} onClick={() => setRevoke(true)}>Revoke…</button>
            : <button type="button" className="btn" style={{ marginRight: 'auto' }} disabled={busy} onClick={() => changeStatus('valid')}>Make valid again</button>)}
          <button type="button" className="btn" onClick={onClose}>Cancel</button>
          {!editing && <button type="button" className="btn" disabled={busy} onClick={() => save(true)}>Save &amp; add another</button>}
          <button type="button" className="btn p" disabled={busy} onClick={() => save(false)}>{busy ? 'Saving…' : editing ? 'Save changes' : 'Save certificate'}</button>
        </div>
      </div>

      {revoke && (
        <div className="dim center" onMouseDown={e => e.target === e.currentTarget && setRevoke(false)}>
          <div className="dialog" role="alertdialog" aria-modal="true" aria-labelledby="rv-title">
            <h2 id="rv-title">Revoke {cert!.certId}?</h2>
            <p className="sub">The verify page will say this certificate is no longer valid. Nothing is deleted, and you can make it valid again later.</p>
            <label className="lb" htmlFor="rv-reason">Reason (only staff see this)</label>
            <input id="rv-reason" className="in" value={reason} onChange={e => setReason(e.target.value)} placeholder="e.g. issued by mistake" autoFocus />
            <div className="foot" style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 18 }}>
              <button className="btn" onClick={() => setRevoke(false)}>Cancel</button>
              <button className="btn dp" disabled={busy || reason.trim().length < 3} onClick={() => changeStatus('revoked')}>Revoke certificate</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
