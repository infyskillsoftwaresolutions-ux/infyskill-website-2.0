'use client';

import { useState } from 'react';

export default function ExamRegister({ slug, feePaise, open }: { slug: string; feePaise: number; open: boolean }) {
  const free = !feePaise;
  const [f, setF] = useState({ name: '', email: '', phone: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState<{ tone: '' | 'bad' | 'wait'; text: string } | null>(null);
  const [link, setLink] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF(v => ({ ...v, [k]: e.target.value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    const res = await fetch('/api/exams/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ slug, ...f }),
    }).catch(() => null);
    const json = res ? await res.json().catch(() => ({})) : {};
    setBusy(false);
    if (!res || !res.ok) {
      setErrors(json.errors ?? {});
      setMsg({ tone: res?.status === 503 ? 'wait' : 'bad', text: json.message ?? 'Something went wrong. Please try again.' });
      return;
    }
    setErrors({});
    setLink(json.url);
    setMsg({ tone: '', text: 'You’re registered. Opening the exam on InfyTrak… Sign in there with the same email.' });
    window.setTimeout(() => window.location.assign(json.url), 1500);
  }

  const inv = (k: string) => (errors[k] ? { 'aria-invalid': true as const, 'aria-describedby': `ex-${k}-err` } : {});
  const err = (k: string) => (errors[k] ? <div className="err" id={`ex-${k}-err`}>{errors[k]}</div> : null);

  return (
    <form className="ex-box" onSubmit={submit} noValidate>
      <div className="ex-price">
        <b>{free ? 'Free' : `₹${feePaise / 100}`}</b>
        <span>{free ? 'certificate on passing' : 'incl. GST · one attempt'}</span>
      </div>
      {!open ? (
        <div className="ex-note wait">This exam is not open right now. Check the Exams page for open exams.</div>
      ) : (
        <>
          <label htmlFor="ex-name">Full name (as on certificate)</label>
          <input id="ex-name" autoComplete="name" value={f.name} onChange={set('name')} {...inv('name')} required />
          {err('name')}
          <label htmlFor="ex-email">Email</label>
          <input id="ex-email" type="email" autoComplete="email" value={f.email} onChange={set('email')} {...inv('email')} required />
          {err('email')}
          <div className="hint">Use this same email on InfyTrak. Your certificate is sent here.</div>
          <label htmlFor="ex-phone">Mobile number <span style={{ fontWeight: 500 }}>(optional)</span></label>
          <input id="ex-phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="10-digit mobile" value={f.phone} onChange={set('phone')} {...inv('phone')} />
          {err('phone')}
          <button className={`ex-go${free ? ' free' : ''}`} disabled={busy || !!link}>
            {busy ? 'Please wait…' : free ? 'Start free exam →' : `Pay ₹${feePaise / 100} & get exam link →`}
          </button>
          <div className="ex-small">{free ? 'The exam opens on InfyTrak, our exam platform.' : 'Secure payment by Razorpay · UPI, cards, net banking'}</div>
          {msg && <div className={`ex-note ${msg.tone}`} role="status">{msg.text}{link && <> If it doesn’t open, <a href={link}>open the exam here</a>.</>}</div>}
        </>
      )}
    </form>
  );
}
