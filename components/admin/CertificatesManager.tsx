'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import CertificateForm, { type Cert } from './CertificateForm';
import { TypeTag } from './bits';

type Page = { rows: Cert[]; total: number; page: number; pages: number };

const fmtDates = (s: string) => s.replace(/(\d{2})\/(\d{2})\/(\d{4})/g, (_, d, m, y) => `${Number(d)} ${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][Number(m) - 1] ?? m} ${y}`).replace(/\s+to\s+/i, ' – ');

export default function CertificatesManager() {
  const router = useRouter();
  const params = useSearchParams();
  const [q, setQ] = useState(params.get('q') ?? '');
  const [type, setType] = useState(params.get('type') ?? '');
  const [status, setStatus] = useState(params.get('status') ?? '');
  const [year, setYear] = useState(params.get('year') ?? '');
  const [page, setPage] = useState(1);
  const [data, setData] = useState<Page | null>(null);
  const [error, setError] = useState('');
  const [open, setOpen] = useState<Cert | 'new' | null>(params.get('new') ? 'new' : null);
  const [toast, setToast] = useState('');

  const load = useCallback(async () => {
    const sp = new URLSearchParams({ q, type, status, year, page: String(page) });
    try {
      const res = await fetch(`/api/admin/certificates?${sp}`);
      if (res.status === 401) return window.location.assign('/admin/login');
      const json = await res.json();
      if (!res.ok) throw new Error(json.message);
      setData(json);
      setError('');
    } catch (e) {
      setError(e instanceof Error && e.message ? e.message : 'Could not load certificates.');
    }
  }, [q, type, status, year, page]);

  useEffect(() => {
    const t = setTimeout(load, q ? 250 : 0);
    return () => clearTimeout(t);
  }, [load, q]);

  // Keep the filters in the address bar so a filtered list can be bookmarked or shared with staff.
  useEffect(() => {
    const sp = new URLSearchParams();
    if (q) sp.set('q', q);
    if (type) sp.set('type', type);
    if (status) sp.set('status', status);
    if (year) sp.set('year', year);
    router.replace(`/admin/certificates${sp.size ? `?${sp}` : ''}`, { scroll: false });
  }, [q, type, status, year, router]);

  const filter = (fn: () => void) => { fn(); setPage(1); };
  const thisYear = new Date().getFullYear();
  const years = Array.from({ length: thisYear - 2021 }, (_, i) => String(thisYear + 1 - i));

  function saved(c: Cert, again?: boolean) {
    setToast(`Saved ${c.certId}`);
    setTimeout(() => setToast(''), 2500);
    if (!again) setOpen(null);
    else setOpen(o => (o && o !== 'new' && o.id === c.id ? c : o)); // e.g. after emailing: show the new "Emailed" date
    load();
  }

  return (
    <>
      <div className="adm-hd">
        <div>
          <h1>Certificates</h1>
          <div className="sub">Everything here is what the public “Verify certificate” page checks against.</div>
        </div>
        <div className="adm-btns">
          <a className="btn" href="/api/admin/certificates/export">⬇️ Export to Excel</a>
          <a className="btn" href="/admin/bulk">⬆️ Bulk upload</a>
          <button className="btn p" onClick={() => setOpen('new')}>+ Add certificate</button>
        </div>
      </div>

      <div className="tools">
        <label className="search">
          <span aria-hidden="true">🔍</span>
          <span className="sr">Search</span>
          <input value={q} onChange={e => filter(() => setQ(e.target.value))} placeholder="Search by name, certificate ID or programme…" />
        </label>
        {[['', 'All types'], ['internship', 'Internship'], ['course', 'Course'], ['workshop', 'Workshop'], ['exam', 'Exam']].map(([v, l]) => (
          <button key={v} className="chip" aria-pressed={type === v} onClick={() => filter(() => setType(v))}>{l}</button>
        ))}
        <select className="select" aria-label="Year" value={year} onChange={e => filter(() => setYear(e.target.value))}>
          <option value="">All years</option>
          {years.map(y => <option key={y} value={y}>{y}</option>)}
          <option value="none">No year in dates</option>
        </select>
        <select className="select" aria-label="Status" value={status} onChange={e => filter(() => setStatus(e.target.value))}>
          <option value="">Any status</option>
          <option value="valid">Valid</option>
          <option value="revoked">Revoked</option>
          <option value="nolink">No PDF link</option>
        </select>
        {type === 'none' && <button className="chip" aria-pressed="true" onClick={() => filter(() => setType(''))}>Type not set ✕</button>}
      </div>

      {error && <div className="alert bad">{error}</div>}

      <div className="card" style={{ padding: 0, border: 0 }}>
        <div className="tbl-wrap">
          <table>
            <thead>
              <tr><th>Certificate ID</th><th>Name</th><th>Type</th><th>Programme</th><th>Dates</th><th>Status</th><th>File</th></tr>
            </thead>
            <tbody>
              {data?.rows.map(r => (
                <tr key={r.id} className="click" onClick={() => setOpen(r)} tabIndex={0} onKeyDown={e => e.key === 'Enter' && setOpen(r)}>
                  <td className="id">{r.certId}</td>
                  <td><div className="nm">{r.name}</div><div className="cl">{r.designation}</div></td>
                  <td><TypeTag type={r.type} /></td>
                  <td>{r.programme}</td>
                  <td style={{ whiteSpace: 'nowrap' }}>{r.duration ? fmtDates(r.duration) : <span className="cl">—</span>}</td>
                  <td>{r.status === 'valid' ? <span className="ok">● Valid</span> : <span className="rv">● Revoked</span>}</td>
                  <td>{r.link ? <a className="fl" href={r.link} target="_blank" rel="noopener noreferrer" onClick={e => e.stopPropagation()}>Open ↗</a> : <span className="fl no">Not added</span>}</td>
                </tr>
              ))}
              {data && !data.rows.length && (
                <tr><td colSpan={7} className="muted" style={{ textAlign: 'center', padding: 28 }}>No certificates match.</td></tr>
              )}
              {!data && !error && (
                <tr><td colSpan={7} className="muted" style={{ textAlign: 'center', padding: 28 }}>Loading…</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {data && data.total > 0 && (
        <div className="pg">
          <span>Showing {(data.page - 1) * 25 + 1}–{Math.min(data.page * 25, data.total)} of {data.total.toLocaleString('en-IN')}</span>
          <div className="btns">
            <button className="btn sm" disabled={data.page <= 1} onClick={() => setPage(p => p - 1)}>‹ Previous</button>
            <span style={{ alignSelf: 'center' }}>Page {data.page} of {data.pages}</span>
            <button className="btn sm" disabled={data.page >= data.pages} onClick={() => setPage(p => p + 1)}>Next ›</button>
          </div>
        </div>
      )}

      {toast && <div className="alert good" role="status" style={{ position: 'fixed', bottom: 20, left: '50%', transform: 'translateX(-50%)', zIndex: 60 }}>✓ {toast}</div>}

      {open && <CertificateForm key={open === 'new' ? 'new' : open.id} cert={open === 'new' ? null : open} onClose={() => setOpen(null)} onSaved={saved} />}
    </>
  );
}
