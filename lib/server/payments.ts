// Paid exam registrations. Razorpay's own records decide what is paid or refunded, never the browser.
import { db, logActivity } from './db';
import { getExamById, type Exam } from './exams-store';
import { capture, createOrder, orderPayments, payMode, since, type RzpPayment } from './razorpay';
import { escapeHtml, mailerConfigured, sendMail } from '../mailer';
import { nameCase } from '../certificate-format';
import { site } from '../site';

type Row = {
  id: number; examId: number; name: string; email: string; status: 'registered' | 'pending_payment' | 'paid' | 'refunded';
  amount: number; orderId: string; paymentId: string | null; test: number; result: string; linkSentAt: string | null;
};
const COLS = `id, exam_id AS examId, name, email, status, amount_paise AS amount, order_id AS orderId, payment_id AS paymentId, test, result, link_sent_at AS linkSentAt`;
const one = (where: string, ...args: (string | number)[]) =>
  db().prepare(`SELECT ${COLS} FROM registrations WHERE ${where} ORDER BY id DESC LIMIT 1`).get(...args) as Row | undefined;
const testNow = () => (payMode() === 'test' ? 1 : 0);
const g = globalThis as unknown as { __infyskillLinks?: boolean; __infyskillPay?: Map<string, Promise<Start>>; __infyskillSweep?: { timer: NodeJS.Timeout; busy: boolean; runs: number } };

// ---------- Starting a payment ----------

export type Start = { orderId: string } | { already: 'paid' | 'passed' };

/** Gives the order to pay. The same student gets the same unpaid order again, so they can't pay twice by mistake. */
export function startPayment(exam: Exam, input: { name: string; email: string; phone: string; ip: string }): Promise<Start> {
  const running = (g.__infyskillPay ??= new Map());
  const key = `${exam.id} ${input.email}`;
  const now = running.get(key);
  if (now) return now;
  const job = start(exam, input).finally(() => running.delete(key));
  running.set(key, job);
  return job;
}

async function start(exam: Exam, input: { name: string; email: string; phone: string; ip: string }): Promise<Start> {
  const mine = 'exam_id = ? AND email = ? AND test = ?';
  const args = [exam.id, input.email, testNow()] as const;
  const paid = () => one(`${mine} AND status = 'paid' AND result <> 'failed'`, ...args); // after a fail they may pay again
  const answer = (r: Row): Start => {
    if (r.result === 'passed') return { already: 'passed' };
    if (r.linkSentAt && Date.now() - Date.parse(r.linkSentAt) > 120_000) resendLink(r.id);
    return { already: 'paid' };
  };
  const before = paid();
  if (before) return answer(before);

  const open = one(`${mine} AND status = 'pending_payment' AND amount_paise = ?`, ...args, exam.feePaise);
  if (open) {
    const now = await settle(open.orderId);
    if (now && now.status === 'paid') return answer(now);
    if (now?.status === 'pending_payment') {
      db().prepare('UPDATE registrations SET name = ?, phone = ? WHERE id = ?').run(input.name, input.phone, open.id);
      return { orderId: open.orderId };
    }
  }
  const order = await createOrder(exam.feePaise, { exam: exam.title.slice(0, 200), email: input.email });
  db()
    .prepare(`INSERT INTO registrations (exam_id, name, email, phone, status, amount_paise, order_id, test, ip) VALUES (?, ?, ?, ?, 'pending_payment', ?, ?, ?, ?)`)
    .run(exam.id, input.name, input.email, input.phone, exam.feePaise, order.id, testNow(), input.ip);
  return { orderId: order.id };
}

// ---------- What Razorpay says about an order ----------

/** Reads the order's payments from Razorpay and updates the registration. Safe to run any number of times. */
export async function settle(orderId: string): Promise<Row | null> {
  const row = one('order_id = ?', orderId);
  if (!row || payMode() === 'off' || row.test !== testNow()) return row ?? null;
  const find = async (...states: RzpPayment['status'][]) =>
    (await orderPayments(orderId)).find(p => states.includes(p.status) && p.currency === 'INR' && p.amount >= row.amount);
  let pay = await find('captured', 'refunded');
  if (!pay) {
    // Approved by the bank but not collected yet (depends on the Razorpay account's settings).
    const held = await find('authorized');
    if (held) {
      try { pay = await capture(held); } catch (error) {
        pay = await find('captured', 'refunded'); // collected by someone else in the same moment
        if (!pay) throw error;
      }
      if (pay.status !== 'captured') pay = undefined;
    }
  }
  if (!pay) return row;

  const back = pay.amount_refunded ?? 0;
  const status = pay.status === 'refunded' || back >= pay.amount ? 'refunded' : 'paid';
  const changed = db()
    .prepare(
      `UPDATE registrations SET status = ?, payment_id = ?, refunded_paise = ?, paid_at = COALESCE(paid_at, ?)
       WHERE id = ? AND (status <> ? OR refunded_paise <> ?)`,
    )
    .run(status, pay.id, Math.min(back, row.amount), new Date(pay.created_at * 1000).toISOString(), row.id, status, Math.min(back, row.amount)).changes;
  if (changed && status !== row.status) logActivity('razorpay', status === 'paid' ? 'payment received' : 'payment refunded', `₹${row.amount / 100} from ${row.email} (${pay.id})`);
  if (changed && status === 'paid') void deliverLinks();
  return one('id = ?', row.id)!;
}

/** Finds payments the website missed (the student closed the page, or the phone lost signal) and new refunds. */
export async function sweep(full: boolean) {
  if (payMode() === 'off') return;
  const test = testNow();
  const ago = (minutes: number) => Math.floor(Date.now() / 1000) - minutes * 60;
  if (one(`status = 'pending_payment' AND test = ?`, test)) {
    const seen = new Set((await since<RzpPayment>('payments', ago(full ? 3 * 24 * 60 : 30))).filter(p => p.status !== 'failed' && p.status !== 'created').map(p => p.order_id));
    for (const id of seen) if (id && one(`order_id = ? AND status = 'pending_payment'`, id)) await settle(id).catch(e => console.error('Payment check failed', id, e));
  }
  if (full && one(`status = 'paid' AND test = ?`, test)) {
    for (const r of await since<{ payment_id: string; amount: number }>('refunds', ago(7 * 24 * 60))) {
      const row = one(`payment_id = ? AND status = 'paid'`, r.payment_id);
      if (row) await settle(row.orderId).catch(e => console.error('Refund check failed', r.payment_id, e));
    }
  }
}

/** Every minute: recent payments and waiting emails. Every 10 minutes: the last 3 days, and refunds. */
export function startPaymentChecks() {
  if (g.__infyskillSweep || payMode() === 'off') return;
  const state = { busy: false, runs: 0, timer: setInterval(() => void run(), Number(process.env.PAYMENT_CHECK_MS) || 60_000) };
  state.timer.unref();
  g.__infyskillSweep = state;
  async function run() {
    if (state.busy) return;
    state.busy = true;
    try {
      void deliverLinks();
      await sweep(state.runs++ % 10 === 0);
    } catch (error) {
      console.error('Payment check failed', error);
    } finally {
      state.busy = false;
    }
  }
  void run();
}

// ---------- The email with the exam link ----------

export function resendLink(id: number) {
  db().prepare(`UPDATE registrations SET link_sent_at = NULL, link_tried_at = NULL, link_tries = 0 WHERE id = ? AND status = 'paid'`).run(id);
  void deliverLinks();
}

async function sendLink(r: Row) {
  const exam = getExamById(r.examId)!;
  const name = nameCase(r.name);
  const amount = `₹${r.amount / 100}`;
  const rules = `Use this same email (${r.email}) in the exam. Your certificate is matched to it. Please take the exam within ${exam.linkDays} days.`;
  const text = [
    `Hi ${name},`, '', `We received your payment of ${amount} for the ${exam.title} exam.`, `Payment ID: ${r.paymentId}`, '',
    `Start your exam: ${exam.infytrakUrl}`, '', rules, '', `Questions? Reply to this email or write to ${site.email}.`,
    `Refund policy: ${site.url}/refund-policy`, '', 'Team InfySkill',
  ].join('\n');
  const html = `<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.6;color:#0f172a;max-width:560px">
  <p>Hi ${escapeHtml(name)},</p>
  <p>We received your payment of <b>${amount}</b> for the <b>${escapeHtml(exam.title)}</b> exam.<br>Payment ID: ${escapeHtml(r.paymentId ?? '')}</p>
  <p><a href="${escapeHtml(exam.infytrakUrl)}" style="display:inline-block;background:#3d57e8;color:#fff;text-decoration:none;font-weight:bold;border-radius:10px;padding:12px 26px">Start exam</a></p>
  <p>${escapeHtml(rules)}</p>
  <p>Questions? Reply to this email or write to <a href="mailto:${site.email}">${site.email}</a>. <a href="${site.url}/refund-policy">Refund policy</a></p>
  <p>Team InfySkill</p></div>`;
  await sendMail({ to: r.email, subject: `Your exam link: ${exam.title}`, text, html, replyTo: site.email });
}

/** Emails the link to everyone who paid and hasn't got it. A failed one is tried again every 5 minutes, up to 12 times. */
export async function deliverLinks() {
  if (g.__infyskillLinks || !mailerConfigured()) return;
  g.__infyskillLinks = true;
  let failures = 0;
  try {
    for (;;) {
      const r = one(`status = 'paid' AND link_sent_at IS NULL AND link_tries < 12 AND (link_tried_at IS NULL OR link_tried_at < ?)`, new Date(Date.now() - 5 * 60_000).toISOString());
      if (!r) break;
      db().prepare(`UPDATE registrations SET link_tries = link_tries + 1, link_tried_at = ? WHERE id = ?`).run(new Date().toISOString(), r.id);
      try {
        await sendLink(r);
        db().prepare(`UPDATE registrations SET link_sent_at = ? WHERE id = ?`).run(new Date().toISOString(), r.id);
        failures = 0;
      } catch (error) {
        console.error('Exam link email failed', r.id, error);
        if (++failures >= 3) break; // the mail server is down: the next check tries again
      }
      await new Promise(resolve => setTimeout(resolve, 1500));
    }
  } catch (error) {
    console.error('Exam link emails stopped', error);
  } finally {
    g.__infyskillLinks = false;
  }
}

// ---------- Admin ----------

export type PaymentRow = {
  id: number; name: string; email: string; phone: string; status: 'pending_payment' | 'paid' | 'refunded'; amountPaise: number; refundedPaise: number;
  paymentId: string | null; test: boolean; at: string; link: '' | 'sent' | 'waiting' | 'failed';
};

export function listPayments(examId: number): PaymentRow[] {
  const rows = db()
    .prepare(
      `SELECT id, name, email, phone, status, amount_paise AS amountPaise, refunded_paise AS refundedPaise, payment_id AS paymentId, test,
        COALESCE(paid_at, created_at) AS at,
        CASE WHEN status <> 'paid' THEN '' WHEN link_sent_at IS NOT NULL THEN 'sent' WHEN link_tries > 0 AND link_tried_at < strftime('%Y-%m-%dT%H:%M:%fZ','now','-90 seconds') THEN 'failed' ELSE 'waiting' END AS link
       FROM registrations WHERE exam_id = ? AND order_id IS NOT NULL ORDER BY at DESC LIMIT 2000`,
    )
    .all(examId) as (Omit<PaymentRow, 'test'> & { test: number })[];
  return rows.map(r => ({ ...r, test: !!r.test }));
}

export const paymentOf = (examId: number, id: number) => one('exam_id = ? AND id = ? AND order_id IS NOT NULL', examId, id);
