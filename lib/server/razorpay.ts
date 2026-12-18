// Talks to Razorpay. The keys are typed on the server with deploy/vps/setup-payments.py and never reach the browser,
// except the key ID, which Razorpay's payment window needs.
import { createHmac, timingSafeEqual } from 'node:crypto';

const keyId = () => process.env.RAZORPAY_KEY_ID ?? '';
const secret = () => process.env.RAZORPAY_KEY_SECRET ?? '';
const base = () => process.env.RAZORPAY_API_BASE || 'https://api.razorpay.com/v1'; // changed only in tests

export type PayMode = 'off' | 'test' | 'live';
export function payMode(): PayMode {
  if (!keyId() || !secret()) return 'off';
  return keyId().startsWith('rzp_live_') ? 'live' : 'test';
}
export const publicKey = keyId;

export type RzpPayment = {
  id: string;
  order_id: string | null;
  status: 'created' | 'authorized' | 'captured' | 'refunded' | 'failed';
  amount: number;
  currency: string;
  amount_refunded: number | null;
  created_at: number;
};

async function api<T>(path: string, body?: unknown): Promise<T> {
  const res = await fetch(base() + path, {
    method: body ? 'POST' : 'GET',
    headers: { Authorization: `Basic ${Buffer.from(`${keyId()}:${secret()}`).toString('base64')}`, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
    cache: 'no-store',
    signal: AbortSignal.timeout(15_000),
  });
  const json = await res.json().catch(() => null);
  if (!res.ok || !json) throw new Error(`Razorpay ${path.split('?')[0]}: ${res.status} ${json?.error?.description ?? ''}`);
  return json as T;
}

export const createOrder = (amount: number, notes: Record<string, string>) =>
  api<{ id: string }>('/orders', { amount, currency: 'INR', notes });
export const orderPayments = async (orderId: string) =>
  (await api<{ items: RzpPayment[] }>(`/orders/${encodeURIComponent(orderId)}/payments`)).items;
export const capture = (p: RzpPayment) => api<RzpPayment>(`/payments/${encodeURIComponent(p.id)}/capture`, { amount: p.amount, currency: p.currency });

/** Everything of one kind created since a time (Unix seconds), at most 1,000. */
export async function since<T>(kind: 'payments' | 'refunds', from: number): Promise<T[]> {
  const all: T[] = [];
  for (let skip = 0; skip < 1000; skip += 100) {
    const { items } = await api<{ items: T[] }>(`/${kind}?from=${from}&count=100&skip=${skip}`);
    all.push(...items);
    if (items.length < 100) break;
  }
  return all;
}

/** True only if Razorpay signed this payment for this order. */
export function signatureOk(orderId: string, paymentId: string, signature: string): boolean {
  const want = createHmac('sha256', secret()).update(`${orderId}|${paymentId}`).digest();
  const got = Buffer.from(signature, 'hex');
  return got.length === want.length && timingSafeEqual(got, want);
}
