'use client';

import { useState } from 'react';

type Row = {
  line: number;
  name: string;
  email: string;
  score: number | null;
  maxScore: number | null;
  percent: number | null;
  action: 'issue' | 'failed' | 'not_paid' | 'already' | 'duplicate' | 'invalid';
  reason: string;
};

const LABEL: Record<Row['action'], string> = {
  issue: 'Gets certificate', failed: 'Not passed', not_paid: 'Not paid', already: 'Already issued', duplicate: 'Repeated', invalid: 'Problem',
};
const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());

async function post(url: string, body: unknown) {
  const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  if (res.status === 401) window.location.assign('/admin/login');
  return { ok: res.ok, status: res.status, json: await res.json().catch(() => ({})) };
}

export default function ExamResults({ examId, passPercent, paid, unsent, mailReady }: { examId: number; passPercent: number; paid: boolean; unsent: number; mailReady: boolean }) {
  const [text, setText] = useState('');
  const [file, setFile] = useState('');
  const [date, setDate] = useState(today());
  const [rows, setRows] = useState<Row[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [left, setLeft] = useState(unsent);

  async function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    setRows(null);
    setMsg(null);
    if (!f) return;
    if (f.size > 5_000_000) return setMsg({ ok: false, text: 'The file is too large (5 MB at most).' });
    if (!/\.(csv|tsv|txt)$/i.test(f.name)) return setMsg({ ok: false, text: 'Choose the CSV file downloaded from InfyTrak (Download → CSV).' });
    setFile(f.name);
    setText(await f.text());
  }

  async function check() {
    setBusy(true);
    setMsg(null);
    const r = await post(`/api/admin/exams/${examId}/results`, { text });
    setBusy(false);
    if (!r.ok) return setMsg({ ok: false, text: r.json.message ?? 'Could not read the file.' });
    setRows(r.json.rows);
  }

  async function issue() {
    setBusy(true);
    const r = await post(`/api/admin/exams/${examId}/results`, { text, save: true, examDate: date });
    setBusy(false);
    if (!r.ok) return setMsg({ ok: false, text: r.json.message ?? 'Could not issue the certificates.' });
    setRows(null);
    setText('');
    setFile('');
    setLeft(n => n + r.json.issued);
    setMsg({ ok: true, text: `${r.json.issued} certificate(s) issued. They are listed below and on the Verify page.` });
    window.setTimeout(() => window.location.reload(), 1200);
  }

  async function emailAll() {
    setBusy(true);
    setMsg(null);
    let total = 0;
    for (;;) {
      const r = await post(`/api/admin/exams/${examId}/email-certificates`, {});
      if (!r.ok) { setMsg({ ok: false, text: r.json.message ?? 'Sending stopped.' }); break; }
      total += r.json.sent;
      setLeft(r.json.remaining);
      if (r.json.failed?.length) { setMsg({ ok: false, text: `Sent ${total}. Could not send ${r.json.failed.join(', ')} — try again later.` }); break; }
      if (!r.json.remaining || !r.json.sent) { setMsg({ ok: true, text: `Sent ${total} certificate email(s).` }); break; }
    }
    setBusy(false);
  }

  const count = (a: Row['action']) => rows?.filter(r => r.action === a).length ?? 0;
  const toIssue = count('issue');

  return (
    <section className="card" id="results">
      <div className="card-h"><h2>Results &amp; certificates</h2></div>
      <ol className="res-steps">
        <li>In InfyTrak, open this test’s results, turn on the <b>Email</b> column and download as <b>CSV</b>.</li>
        <li>Choose the file here and press <b>Check file</b>. Nothing is saved yet.</li>
        <li>Students with {passPercent}% or more{paid ? ' who paid' : ''} get a certificate with their score.</li>
      </ol>
      <div className="res-pick">
        <label className="btn">📄 {file || 'Choose results file'}<input type="file" accept=".csv,.tsv,.txt,text/csv" onChange={pick} hidden /></label>
        <label className="res-date">Exam date <input type="date" className="in" value={date} max={today()} onChange={e => setDate(e.target.value)} /></label>
        <button className="btn p" disabled={!text || busy} onClick={check}>Check file</button>
      </div>
      {msg && <div className={`alert ${msg.ok ? 'good' : 'bad'}`} role="status">{msg.text}</div>}

      {rows && (
        <>
          <div className="pills">
            <span className="pill ok">{toIssue} get a certificate</span>
            {count('failed') > 0 && <span className="pill bad">{count('failed')} not passed</span>}
            {count('not_paid') > 0 && <span className="pill bad">{count('not_paid')} not paid</span>}
            {count('already') > 0 && <span className="pill">{count('already')} already issued</span>}
            {count('duplicate') + count('invalid') > 0 && <span className="pill bad">{count('duplicate') + count('invalid')} with problems</span>}
          </div>
          <div className="tbl-wrap res-tbl">
            <table>
              <thead><tr><th>Row</th><th>Name</th><th>Email</th><th>Score</th><th>%</th><th>Result</th></tr></thead>
              <tbody>
                {rows.map(r => (
                  <tr key={r.line}>
                    <td className="muted">{r.line}</td>
                    <td><span className="nm">{r.name || '—'}</span></td>
                    <td>{r.email || '—'}</td>
                    <td>{r.score !== null && r.maxScore ? `${r.score} / ${r.maxScore}` : '—'}</td>
                    <td>{r.percent !== null ? `${r.percent}%` : '—'}</td>
                    <td><span className={r.action === 'issue' ? 'ok' : r.action === 'already' ? 'fl no' : 'rv'}>{LABEL[r.action]}</span>{r.reason && <div className="cl">{r.reason}</div>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="adm-btns" style={{ marginTop: 14, justifyContent: 'flex-end' }}>
            <button className="btn" onClick={() => setRows(null)}>Cancel</button>
            <button className="btn p" disabled={!toIssue || busy} onClick={issue}>Issue {toIssue} certificate{toIssue === 1 ? '' : 's'}</button>
          </div>
        </>
      )}

      {left > 0 && (
        <div className="note-warn" style={{ marginTop: 16, marginBottom: 0 }}>
          <span>{left} certificate{left === 1 ? '' : 's'} not emailed yet.{!mailReady && ' Email isn’t set up on the server yet.'}</span>
          <button className="btn p sm" disabled={busy || !mailReady} onClick={emailAll}>Email certificates</button>
        </div>
      )}
    </section>
  );
}
