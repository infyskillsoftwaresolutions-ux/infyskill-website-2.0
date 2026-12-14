'use client';

import { useMemo, useState } from 'react';
import { TYPE_LABEL } from './bits';

type Row = { certId: string; name: string; programme: string; type: string; designation: string; duration: string; link: string; email: string };
type Result = { row: number; ok: boolean; problems: string[] };

const HEADERS: Record<string, keyof Row> = {
  name: 'name', 'full name': 'name', 'student name': 'name',
  programme: 'programme', program: 'programme', course: 'programme', domain: 'programme',
  type: 'type', category: 'type',
  designation: 'designation', role: 'designation',
  duration: 'duration', dates: 'duration', date: 'duration',
  'certificate id': 'certId', 'cert id': 'certId', id: 'certId', 'certificate no': 'certId',
  'certificate link': 'link', link: 'link', 'pdf link': 'link', url: 'link',
  email: 'email', 'email id': 'email', 'email address': 'email', mail: 'email',
};

/** Reads rows pasted from Excel/Google Sheets (tab separated) or a CSV file. */
function parse(text: string): string[][] {
  const tab = text.includes('\t');
  const rows: string[][] = [];
  let row: string[] = [], cell = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"' && cell === '') quoted = true;
    else if (ch === (tab ? '\t' : ',')) { row.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(cell); rows.push(row); row = []; cell = '';
    } else cell += ch;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows.filter(r => r.some(c => c.trim()));
}

export default function BulkUpload() {
  const [text, setText] = useState('');
  const [type, setType] = useState('internship');
  const [programme, setProgramme] = useState('');
  const [duration, setDuration] = useState('');
  const [results, setResults] = useState<Result[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [saved, setSaved] = useState(0);

  const { rows, unknown } = useMemo(() => {
    const table = parse(text);
    if (!table.length) return { rows: [] as Row[], unknown: [] as string[] };
    const head = table[0].map(h => HEADERS[h.trim().toLowerCase()]);
    const hasHeader = head.filter(Boolean).length >= 2;
    const cols: (keyof Row | undefined)[] = hasHeader ? head : ['name', 'certId', 'designation', 'link'];
    const unknown = hasHeader ? table[0].filter((_, i) => !head[i]).map(h => h.trim()).filter(Boolean) : [];
    const rows = (hasHeader ? table.slice(1) : table).map(cells => {
      const r: Row = { certId: '', name: '', programme, type, designation: '', duration, link: '', email: '' };
      cols.forEach((k, i) => { if (k && cells[i]?.trim()) r[k] = cells[i].trim(); });
      if (!r.designation) r.designation = type === 'course' ? 'Student' : type === 'workshop' ? 'Participant' : 'Intern';
      return r;
    });
    return { rows, unknown };
  }, [text, type, programme, duration]);

  async function send(save: boolean) {
    setBusy(true);
    setMessage('');
    try {
      const res = await fetch('/api/admin/certificates/bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rows, save }),
      });
      if (res.status === 401) return window.location.assign('/admin/login');
      const json = await res.json().catch(() => ({}));
      if (!res.ok) return setMessage(json.message || 'Could not check the rows.');
      if (json.saved !== undefined) {
        setSaved(json.saved);
        setText('');
        setResults(null);
      } else setResults(json.results);
    } catch {
      setMessage('We could not reach the server.');
    } finally {
      setBusy(false);
    }
  }

  async function readFile(file: File) {
    if (file.size > 2_000_000) return setMessage('That file is too big. Use a CSV under 2 MB.');
    setText(await file.text());
    setResults(null);
  }

  const bad = results?.filter(r => !r.ok).length ?? 0;
  const step = saved ? 3 : results ? 2 : 1;

  return (
    <>
      <div className="adm-hd">
        <div>
          <h1>Bulk upload</h1>
          <div className="sub">Add a whole batch at once, for example everyone from one workshop.</div>
        </div>
      </div>

      <div className="steps">
        <span className={step === 1 ? 'on' : 'done'}><i>{step > 1 ? '✓' : 1}</i>Paste or upload</span>
        <span className={step === 2 ? 'on' : step > 2 ? 'done' : ''}><i>{step > 2 ? '✓' : 2}</i>Check the rows</span>
        <span className={step === 3 ? 'done' : ''}><i>{step === 3 ? '✓' : 3}</i>Saved</span>
      </div>

      {saved > 0 && (
        <div className="alert good" role="status" style={{ marginBottom: 16 }}>
          ✅ {saved} certificates added. They can be verified on the website now. <a className="fl" href="/admin/certificates">See them →</a>{' '}
          <button className="btn link" onClick={() => setSaved(0)}>Upload another batch</button>
        </div>
      )}

      {!saved && (
        <div className="cards two">
          <section className="card">
            <div className="same">
              <label className="lb">Same for every row (used when a row leaves it empty)</label>
              <div className="seg" role="group" aria-label="Type" style={{ marginBottom: 8 }}>
                {(['internship', 'course', 'workshop'] as const).map(t => (
                  <button key={t} type="button" aria-pressed={type === t} onClick={() => { setType(t); setResults(null); }}>{TYPE_LABEL[t]}</button>
                ))}
              </div>
              <div className="f2">
                <div>
                  <label className="lb" htmlFor="bu-prog">Programme</label>
                  <input id="bu-prog" className="in" value={programme} onChange={e => { setProgramme(e.target.value); setResults(null); }} placeholder="e.g. Python Bootcamp" />
                </div>
                <div>
                  <label className="lb" htmlFor="bu-dur">Dates</label>
                  <input id="bu-dur" className="in" value={duration} onChange={e => { setDuration(e.target.value); setResults(null); }} placeholder="14/11/2026 or 01/06/2026 to 31/07/2026" />
                </div>
              </div>
            </div>

            <label className="lb" htmlFor="bu-text">Paste rows from Excel or Google Sheets (with the heading row)</label>
            <textarea id="bu-text" className="in" value={text} onChange={e => { setText(e.target.value); setResults(null); }} placeholder={'Name\tCertificate ID\tCertificate Link\nRavi Kumar\tISETWD14112026\thttps://drive.google.com/…'} />
            <div className="hint">
              Or <label style={{ color: '#3d57e8', fontWeight: 700, cursor: 'pointer' }}>choose a CSV file<input type="file" accept=".csv,text/csv" hidden onChange={e => e.target.files?.[0] && readFile(e.target.files[0])} /></label>.
              Columns it understands: Name, Email, Programme, Type, Designation, Duration, Certificate ID, Certificate Link. Up to 1,000 rows.
            </div>
            {unknown.length > 0 && <div className="hint" style={{ color: '#c2561d' }}>Ignored columns: {unknown.join(', ')}</div>}
            {message && <div className="alert bad">{message}</div>}
            <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
              <button className="btn p" disabled={busy || !rows.length} onClick={() => send(false)}>{busy && !results ? 'Checking…' : `Check ${rows.length || ''} rows`}</button>
            </div>
          </section>

          <section className="card">
            <div className="card-h"><h2>Check before saving</h2></div>
            {!results && <p className="sub">Paste your rows and press “Check”. Nothing is saved until you confirm.</p>}
            {results && (
              <>
                <div className="pills">
                  <span className="pill ok">{results.length - bad} ready</span>
                  {bad > 0 && <span className="pill bad">{bad} need fixing</span>}
                </div>
                <div className="tbl-wrap" style={{ maxHeight: 420, overflowY: 'auto' }}>
                  <table>
                    <thead><tr><th>#</th><th>Name</th><th>Certificate ID</th><th>Result</th></tr></thead>
                    <tbody>
                      {results.map(r => (
                        <tr key={r.row} className={r.ok ? '' : 'bad'}>
                          <td>{r.row}</td>
                          <td>{rows[r.row - 1]?.name || <span className="cl">—</span>}</td>
                          <td className="id">{rows[r.row - 1]?.certId || '—'}</td>
                          <td>{r.ok ? <span className="ok">✓ OK</span> : <span className="pb">{r.problems.join(' ')}</span>}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {bad > 0 ? (
                  <div className="alert bad">Fix the rows marked in red in your sheet, paste again and check. Nothing has been saved.</div>
                ) : (
                  <button className="btn p" style={{ marginTop: 14 }} disabled={busy} onClick={() => send(true)}>{busy ? 'Saving…' : `Save all ${results.length} certificates`}</button>
                )}
              </>
            )}
          </section>
        </div>
      )}
    </>
  );
}
