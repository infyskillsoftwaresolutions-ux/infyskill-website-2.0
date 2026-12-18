'use client';

import { useState } from 'react';
import Link from 'next/link';

export type ExamData = {
  id: number;
  slug: string;
  title: string;
  category: string;
  summary: string;
  about: string;
  topics: string[];
  questions: number;
  durationMin: number;
  passPercent: number;
  feePaise: number;
  attempts: number;
  linkDays: number;
  infytrakUrl: string;
  certificateTitle: string;
  opensAt: string | null;
  closesAt: string | null;
  status: 'draft' | 'published' | 'closed';
};

type Draft = Omit<ExamData, 'id' | 'feePaise' | 'opensAt' | 'closesAt' | 'questions' | 'durationMin' | 'passPercent' | 'attempts' | 'linkDays'> & {
  questions: string; durationMin: string; passPercent: string; attempts: string; linkDays: string;
  feeRupees: string; opensAt: string; closesAt: string;
};

const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());

function toDraft(e: ExamData | null): Draft {
  return {
    slug: e?.slug ?? '',
    title: e?.title ?? '',
    category: e?.category ?? 'Programming',
    summary: e?.summary ?? '',
    about: e?.about ?? '',
    topics: e?.topics ?? [],
    questions: e ? String(e.questions) : '',
    durationMin: e ? String(e.durationMin) : '',
    passPercent: e ? String(e.passPercent) : '60',
    attempts: e ? String(e.attempts) : '1',
    linkDays: e ? String(e.linkDays) : '7',
    feeRupees: e ? String(e.feePaise / 100) : '0',
    infytrakUrl: e?.infytrakUrl ?? '',
    certificateTitle: e?.certificateTitle ?? '',
    opensAt: e?.opensAt ?? today(),
    closesAt: e?.closesAt ?? '',
    status: e?.status ?? 'draft',
  };
}

export default function ExamEditor({ exam, categories, payMode }: { exam: ExamData | null; categories: string[]; payMode: 'off' | 'test' | 'live' }) {
  const [d, setD] = useState<Draft>(toDraft(exam));
  const [paid, setPaid] = useState((exam?.feePaise ?? 0) > 0);
  const [topic, setTopic] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const set = (k: keyof Draft) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setD(v => ({ ...v, [k]: e.target.value }));

  function addTopic() {
    const t = topic.trim().replace(/,/g, ' ');
    if (t && !d.topics.includes(t) && d.topics.length < 12) setD(v => ({ ...v, topics: [...v.topics, t] }));
    setTopic('');
  }

  async function save(status: Draft['status']) {
    setBusy(true);
    setMessage(null);
    const body = { ...d, status, feeRupees: paid ? d.feeRupees : '0' };
    const res = await fetch(exam ? `/api/admin/exams/${exam.id}` : '/api/admin/exams', {
      method: exam ? 'PATCH' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const json = await res.json().catch(() => ({}));
    setBusy(false);
    if (res.status === 401) return window.location.assign('/admin/login');
    if (!res.ok) {
      setErrors(json.errors ?? {});
      setMessage({ ok: false, text: json.message ?? 'Could not save.' });
      return;
    }
    setErrors({});
    if (!exam) return window.location.assign(`/admin/exams/${json.exam.id}`);
    setD(toDraft(json.exam));
    setMessage({ ok: true, text: status === 'published' ? 'Saved. The exam is on the website.' : status === 'closed' ? 'Saved. The exam is closed.' : 'Saved as draft.' });
  }

  const err = (k: string) => (errors[k] ? <div className="err">{errors[k]}</div> : null);
  const inv = (k: string) => (errors[k] ? { 'aria-invalid': true as const } : {});
  const fee = Number(d.feeRupees) || 0;

  return (
    <div className="exam-ed">
      <div className="adm-hd">
        <div>
          <div className="sub"><Link href="/admin/exams">Exams</Link> › {exam ? exam.title : 'Add exam'}</div>
          <h1>{exam ? 'Edit exam' : 'Add an exam'}</h1>
          <p className="sub">Make the test in InfyTrak first, then paste its link here. This page decides how it looks on infyskill.in.</p>
        </div>
        <div className="adm-btns">
          {exam?.status === 'published' && <a className="btn" href={`/exams/${exam.slug}`} target="_blank" rel="noreferrer">View on website ↗</a>}
          {exam?.status === 'published' && <button className="btn" disabled={busy} onClick={() => save('closed')}>Close exam</button>}
          <button className="btn" disabled={busy} onClick={() => save('draft')}>Save as draft</button>
          <button className="btn p" disabled={busy} onClick={() => save('published')}>{exam?.status === 'published' ? 'Save changes' : 'Publish on website'}</button>
        </div>
      </div>
      {message && <div className={`alert ${message.ok ? 'good' : 'bad'}`} role="status" style={{ marginBottom: 14 }}>{message.text}</div>}
      {exam && <p className="sub" style={{ marginBottom: 12 }}>Status: <b>{exam.status === 'published' ? 'On the website' : exam.status === 'closed' ? 'Closed' : 'Draft'}</b></p>}

      <div className="exam-grid">
        <div>
          <section className="card">
            <h2 className="sec-h"><i>1</i>Link to the InfyTrak test</h2>
            <label className="lb" htmlFor="ex-url">InfyTrak test link</label>
            <div style={{ display: 'flex', gap: 8 }}>
              <input id="ex-url" className="in" placeholder="https://infytrak.infyskill.in/…" value={d.infytrakUrl} onChange={set('infytrakUrl')} {...inv('infytrakUrl')} />
              {d.infytrakUrl.startsWith('https://') && <a className="btn" href={d.infytrakUrl} target="_blank" rel="noreferrer">Open ↗</a>}
            </div>
            {err('infytrakUrl')}
            <div className="hint">InfyTrak → your test → Share → Copy link. Students go to this link after they register.</div>
          </section>

          <section className="card">
            <h2 className="sec-h"><i>2</i>What students see</h2>
            <label className="lb" htmlFor="ex-title">Exam title (shown on website)</label>
            <input id="ex-title" className="in" value={d.title} onChange={set('title')} {...inv('title')} />
            {err('title')}
            <div className="f2">
              <div>
                <label className="lb" htmlFor="ex-cat">Category</label>
                <select id="ex-cat" className="in" value={d.category} onChange={set('category')}>
                  {categories.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="lb" htmlFor="ex-slug">Web address</label>
                <input id="ex-slug" className="in" placeholder="made from the title" value={d.slug} onChange={set('slug')} {...inv('slug')} />
                {err('slug')}
                <div className="hint">infyskill.in/exams/{d.slug || 'exam-title'}</div>
              </div>
            </div>
            <label className="lb" htmlFor="ex-sum">Short description (on the exam card)</label>
            <input id="ex-sum" className="in" maxLength={300} value={d.summary} onChange={set('summary')} />
            <label className="lb" htmlFor="ex-about">About this exam (exam page)</label>
            <textarea id="ex-about" className="in plain" rows={4} maxLength={3000} value={d.about} onChange={set('about')} />
            <label className="lb" htmlFor="ex-topic">Topics covered</label>
            <div className="topics">
              {d.topics.map(t => (
                <span key={t}>{t}<button type="button" aria-label={`Remove ${t}`} onClick={() => setD(v => ({ ...v, topics: v.topics.filter(x => x !== t) }))}>✕</button></span>
              ))}
              <input id="ex-topic" placeholder="+ Add topic" value={topic} onChange={e => setTopic(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); addTopic(); } }} onBlur={addTopic} />
            </div>
            <div className="f4" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
              <div><label className="lb" htmlFor="ex-q">Questions</label><input id="ex-q" className="in" inputMode="numeric" value={d.questions} onChange={set('questions')} {...inv('questions')} />{err('questions')}</div>
              <div><label className="lb" htmlFor="ex-d">Duration (minutes)</label><input id="ex-d" className="in" inputMode="numeric" value={d.durationMin} onChange={set('durationMin')} {...inv('durationMin')} />{err('durationMin')}</div>
              <div><label className="lb" htmlFor="ex-p">Pass mark (%)</label><input id="ex-p" className="in" inputMode="decimal" value={d.passPercent} onChange={set('passPercent')} {...inv('passPercent')} />{err('passPercent')}</div>
            </div>
            <div className="hint">Keep these the same as in InfyTrak. The pass mark here decides who gets a certificate.</div>
          </section>

          <section className="card">
            <h2 className="sec-h"><i>3</i>Fee</h2>
            <div className="seg" style={{ gridTemplateColumns: '1fr 1fr' }}>
              <button type="button" aria-pressed={!paid} onClick={() => setPaid(false)}>Free</button>
              <button type="button" aria-pressed={paid} onClick={() => setPaid(true)}>Paid</button>
            </div>
            {paid && (
              <>
                <div className="f4" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
                  <div><label className="lb" htmlFor="ex-fee">Fee (₹, incl. GST)</label><input id="ex-fee" className="in" inputMode="numeric" value={d.feeRupees} onChange={set('feeRupees')} {...inv('feeRupees')} />{err('feeRupees')}</div>
                  <div><label className="lb" htmlFor="ex-att">Attempts per payment</label>
                    <select id="ex-att" className="in" value={d.attempts} onChange={set('attempts')}>{[1, 2, 3].map(n => <option key={n}>{n}</option>)}</select></div>
                  <div><label className="lb" htmlFor="ex-days">Link valid after payment</label>
                    <select id="ex-days" className="in" value={d.linkDays} onChange={set('linkDays')}>{[3, 7, 14, 30].map(n => <option key={n} value={n}>{n} days</option>)}</select></div>
                </div>
                <div className="pay-note">💳 {payMode === 'live' ? 'Students pay online with Razorpay and get the exam link at once.' : payMode === 'test' ? 'Razorpay is in test mode: only signed-in staff can try paying. Students see the price, but can’t register yet.' : 'Razorpay isn’t connected yet. Until then a paid exam shows its price, but students can’t register.'}</div>
              </>
            )}
          </section>

          <section className="card">
            <h2 className="sec-h"><i>4</i>Certificate &amp; dates</h2>
            <label className="lb" htmlFor="ex-ct">Name printed on certificate</label>
            <input id="ex-ct" className="in" placeholder={d.title || 'Same as the exam title'} value={d.certificateTitle} onChange={set('certificateTitle')} />
            <div className="hint">Exam certificate with the student’s score, percentage, grade and a QR code.</div>
            <div className="f2">
              <div><label className="lb" htmlFor="ex-open">Open from</label><input id="ex-open" type="date" className="in" value={d.opensAt} onChange={set('opensAt')} {...inv('opensAt')} />{err('opensAt')}</div>
              <div><label className="lb" htmlFor="ex-close">Close on (optional)</label><input id="ex-close" type="date" className="in" value={d.closesAt} onChange={set('closesAt')} {...inv('closesAt')} />{err('closesAt')}</div>
            </div>
          </section>
        </div>

        <aside className="exam-pv">
          <div className="pvh">Preview · how students see it</div>
          <div className="xcard">
            <div className={`xban${paid && fee > 0 ? "" : " free"}`}><small>InfySkill · Certificate exam</small><span>{paid && fee > 0 ? `₹${fee}` : 'FREE'}</span><b>{d.title || 'Exam title'}</b></div>
            <div className="xbody">
              <p>{d.summary || 'Short description of the exam.'}</p>
              <div className="xfacts"><div>Questions<b>{d.questions || '—'}</b></div><div>Duration<b>{d.durationMin ? `${d.durationMin} min` : '—'}</b></div><div>Pass mark<b>{d.passPercent ? `${d.passPercent}%` : '—'}</b></div></div>
              <div className="xtp">{d.topics.map(t => <span key={t}>{t}</span>)}</div>
              <div className={`xcta${paid && fee > 0 ? '' : ' free'}`}>{paid && fee > 0 ? 'View exam & register →' : 'Start free exam →'}</div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
