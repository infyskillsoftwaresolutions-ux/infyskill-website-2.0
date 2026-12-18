'use client';

import { useState } from 'react';
import Link from 'next/link';

type Paid = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };
type Checkout = new (options: Record<string, unknown>) => { open: () => void };
const SCRIPT = 'https://checkout.razorpay.com/v1/checkout.js';
const razorpay = () => (window as unknown as { Razorpay?: Checkout }).Razorpay;

/** Loads Razorpay's payment window the first time it is needed. */
function loadCheckout(): Promise<Checkout | null> {
  const ready = razorpay();
  if (ready) return Promise.resolve(ready);
  return new Promise(resolve => {
    const s = document.createElement('script');
    s.src = SCRIPT;
    s.onload = () => resolve(razorpay() ?? null);
    s.onerror = () => { s.remove(); resolve(null); };
    document.head.appendChild(s);
  });
}
const post = async (url: string, body: unknown) => {
  const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).catch(() => null);
  return { res, json: res ? await res.json().catch(() => ({})) : {} };
};

export default function ExamRegister({ slug, feePaise, passPercent, open }: { slug: string; feePaise: number; passPercent: number; open: boolean }) {
  const free = !feePaise;
  const [f, setF] = useState({ name: '', email: '', phone: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState<{ tone: '' | 'bad' | 'wait'; text: string } | null>(null);
  const [link, setLink] = useState('');
  const [paid, setPaid] = useState<{ url: string; paymentId: string; email: string } | null>(null);
  const [stop, setStop] = useState(false); // nothing more to press: already paid, or the payment is being confirmed
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF(v => ({ ...v, [k]: e.target.value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    const { res, json } = await post('/api/exams/register', { slug, ...f });
    if (res?.ok && json.orderId) { setErrors({}); return pay(json); }
    setBusy(false);
    if (!res || !res.ok) {
      setErrors(json.errors ?? {});
      setMsg({ tone: res?.status === 503 ? 'wait' : 'bad', text: json.message ?? 'Something went wrong. Please try again.' });
      return;
    }
    setErrors({});
    if (json.done) { setStop(true); setMsg({ tone: '', text: json.done }); return; }
    setLink(json.url);
    setMsg({ tone: '', text: 'You’re registered. Opening the exam on InfyTrak… Sign in there with the same email.' });
    window.setTimeout(() => window.location.assign(json.url), 1500);
  }

  async function pay(order: { orderId: string; keyId: string; amount: number; title: string }) {
    const Razorpay = await loadCheckout();
    if (!Razorpay) {
      setBusy(false);
      setMsg({ tone: 'bad', text: 'The payment window could not open. Check your internet connection or ad blocker, then try again.' });
      return;
    }
    let finished = false;
    new Razorpay({
      key: order.keyId, order_id: order.orderId, amount: order.amount, currency: 'INR',
      name: 'InfySkill EduTech', description: order.title,
      prefill: { name: f.name, email: f.email, contact: f.phone },
      theme: { color: '#3d57e8' },
      handler: (r: Paid) => { finished = true; void confirm(r); },
      modal: {
        ondismiss: () => {
          if (finished) return;
          setBusy(false);
          setMsg({ tone: 'wait', text: 'Payment not completed. You can try again. If money was taken, don’t pay again: your exam link will be emailed within a few minutes.' });
        },
      },
    }).open();
  }

  async function confirm(r: Paid) {
    setMsg({ tone: 'wait', text: 'Confirming your payment… Please keep this page open.' });
    const body = { orderId: r.razorpay_order_id, paymentId: r.razorpay_payment_id, signature: r.razorpay_signature };
    for (let i = 0; i < 6; i++) {
      const { res, json } = await post('/api/exams/confirm', body);
      if (res?.status === 200 && json.url) { setPaid(json); return; }
      if (res && res.status >= 400 && res.status < 500) { setStop(true); setBusy(false); setMsg({ tone: 'bad', text: json.message }); return; }
      await new Promise(done => window.setTimeout(done, 2500));
    }
    setStop(true);
    setBusy(false);
    setMsg({ tone: 'wait', text: `Your payment is still being confirmed. Please don’t pay again: the exam link will be emailed to ${f.email}. Payment ID: ${r.razorpay_payment_id}` });
  }

  const inv = (k: string) => (errors[k] ? { 'aria-invalid': true as const, 'aria-describedby': `ex-${k}-err` } : {});
  const err = (k: string) => (errors[k] ? <div className="err" id={`ex-${k}-err`}>{errors[k]}</div> : null);

  if (paid) return (
    <div className="ex-box ex-done" role="status">
      <span className="tick" aria-hidden="true">✓</span>
      <h2>Payment received</h2>
      <p>We are also emailing this to {paid.email}</p>
      <dl>
        <div><dt>Paid</dt><dd>₹{feePaise / 100}</dd></div>
        <div><dt>Payment ID</dt><dd>{paid.paymentId}</dd></div>
        <div><dt>Pass mark</dt><dd>{passPercent}%</dd></div>
      </dl>
      <a className="ex-go" href={paid.url}>Start exam →</a>
      <p>Use the same email in the exam. Your certificate is matched to it.</p>
    </div>
  );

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
          <label htmlFor="ex-phone">Mobile number {free && <span style={{ fontWeight: 500 }}>(optional)</span>}</label>
          <input id="ex-phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="10-digit mobile" value={f.phone} onChange={set('phone')} {...inv('phone')} required={!free} />
          {err('phone')}
          <button className={`ex-go${free ? ' free' : ''}`} disabled={busy || stop || !!link}>
            {busy ? 'Please wait…' : free ? 'Start free exam →' : `Pay ₹${feePaise / 100} & get exam link →`}
          </button>
          <div className="ex-small">{free ? 'The exam opens on InfyTrak, our exam platform.' : <>🔒 Secure payment by Razorpay<br />By paying you agree to the <Link href="/terms" target="_blank">Terms</Link> and <Link href="/refund-policy" target="_blank">Refund policy</Link></>}</div>
          {msg && <div className={`ex-note ${msg.tone}`} role="status">{msg.text}{link && <> If it doesn’t open, <a href={link}>open the exam here</a>.</>}</div>}
        </>
      )}
    </form>
  );
}
