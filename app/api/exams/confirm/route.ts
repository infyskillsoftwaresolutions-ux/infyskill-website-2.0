import { NextResponse } from 'next/server';
import { sameOrigin } from '@/lib/server/admin-api';
import { clientKey, rateLimit } from '@/lib/rate-limit';
import { getExamById } from '@/lib/server/exams-store';
import { settle } from '@/lib/server/payments';
import { payMode, signatureOk } from '@/lib/server/razorpay';

export const runtime = 'nodejs';

const str = (v: unknown) => (typeof v === 'string' ? v.slice(0, 200) : '');

/** After Razorpay's window closes: checks the signature, then the payment itself, and answers with the exam link. */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return NextResponse.json({ message: 'Blocked request.' }, { status: 403 });
  if (!rateLimit(clientKey(req, 'exam-confirm'), 1500, 10 * 60_000)) return NextResponse.json({ message: 'Too many tries. Please wait a few minutes.' }, { status: 429 });
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const orderId = str(body?.orderId), paymentId = str(body?.paymentId);
  if (payMode() === 'off' || !orderId || !paymentId || !signatureOk(orderId, paymentId, str(body?.signature)))
    return NextResponse.json({ message: 'This payment could not be checked. If money was taken, your exam link will reach your email.' }, { status: 400 });
  try {
    const row = await settle(orderId);
    const exam = row && getExamById(row.examId);
    if (row?.status === 'paid' && exam) return NextResponse.json({ url: exam.infytrakUrl, paymentId: row.paymentId, email: row.email });
  } catch (error) {
    console.error('Payment confirm failed', orderId, error);
  }
  return NextResponse.json({ waiting: true }, { status: 202 }); // the page asks again; the server's own check also finds it
}
