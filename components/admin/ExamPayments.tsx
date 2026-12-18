'use client';

import { useState } from 'react';
import { when } from './bits';
import type { PaymentRow } from '@/lib/server/payments';

const rupees = (paise: number) => `₹${(paise / 100).toLocaleString('en-IN')}`;
const STATUS = { paid: ['ok', 'Paid'], refunded: ['fl no', 'Refunded'], pending_payment: ['fl', 'Not completed'] } as const;

export default function ExamPayments({ examId, initial, mode }: { examId: number; initial: PaymentRow[]; mode: 'off' | 'test' | 'live' }) {
  const [rows, setRows] = useState(initial);
  const [busy, setBusy] = useState(0);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const real = rows.filter(r => !r.test); // practice payments are listed but never counted
  const count = (s: PaymentRow['status']) => real.filter(r => r.status === s).length;
  const received = real.reduce((n, r) => n + (r.status === 'pending_payment' ? 0 : r.amountPaise - r.refundedPaise), 0);

  async function act(id: number, action: 'resend' | 'check') {
    setBusy(id);
    const res = await fetch(`/api/admin/exams/${examId}/payments`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, action }) }).catch(() => null);
    const json = res ? await res.json().catch(() => ({})) : {};
    setBusy(0);
    if (json.payments) setRows(json.payments);
    setMsg({ ok: !!res?.ok, text: json.message ?? 'Something went wrong. Please try again.' });
  }

  return (
    <section className="card" id="payments" style={{ marginTop: 16 }}>
      <div className="card-h"><h2>Payments</h2></div>
      {mode === 'test' && <div className="note-warn"><span>Test mode: only you can try paying, while signed in here. Students see “opens soon”. No real money moves.</span></div>}
      {mode === 'off' && <div className="note-warn"><span>Razorpay isn’t connected yet, so students can’t pay.</span></div>}
      <div className="fm-kp">
        <div><b>{rupees(received)}</b>Received</div>
        <div><b>{count('paid')}</b>Paid</div>
        <div><b>{count('pending_payment')}</b>Not completed</div>
        <div><b>{count('refunded')}</b>Refunded</div>
      </div>
      {msg && <div className={`alert ${msg.ok ? 'good' : 'bad'}`} role="status" style={{ margin: '0 0 14px' }}>{msg.text}</div>}
      {rows.length === 0 ? <p className="sub">No payments yet.</p> : (
        <div className="tbl-wrap">
          <table>
            <thead><tr><th>Student</th><th>Email</th><th>Amount</th><th>Payment ID</th><th>Date</th><th>Status</th><th aria-label="Action" /></tr></thead>
            <tbody>
              {rows.map(r => (
                <tr key={r.id}>
                  <td><span className="nm">{r.name}</span><div className="cl">{r.phone}</div></td>
                  <td>{r.email}</td>
                  <td>{rupees(r.amountPaise)}{r.status === 'paid' && r.refundedPaise > 0 && <div className="cl">{rupees(r.refundedPaise)} refunded</div>}</td>
                  <td className="id">{r.paymentId ?? '—'}</td>
                  <td className="cl">{when(r.at)}</td>
                  <td>
                    <span className={STATUS[r.status][0]}>{STATUS[r.status][1]}</span>{r.test && <div className="cl">Test</div>}
                    {r.link && <div className="cl">{r.link === 'sent' ? 'Link emailed' : r.link === 'failed' ? 'Link email failed' : 'Link email waiting'}</div>}
                  </td>
                  <td>{r.status !== 'refunded' && <button className="btn sm" disabled={busy === r.id} onClick={() => act(r.id, r.status === 'paid' ? 'resend' : 'check')}>{busy === r.id ? 'Please wait…' : r.status === 'paid' ? 'Resend link' : 'Check again'}</button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="sub" style={{ marginTop: 12 }}>Make refunds in your Razorpay dashboard. The status here changes by itself within about 10 minutes. Received is before Razorpay’s charges. Only students marked Paid can get a certificate.</p>
    </section>
  );
}
