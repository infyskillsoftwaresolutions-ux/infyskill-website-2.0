import { NextResponse } from 'next/server';
import { readJson, withAdmin } from '@/lib/server/admin-api';
import { listPayments, paymentOf, resendLink, settle } from '@/lib/server/payments';
import { mailerConfigured } from '@/lib/mailer';

export const runtime = 'nodejs';

/** { id, action: 'resend' } emails the exam link again; { id, action: 'check' } asks Razorpay about the payment. */
export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  return withAdmin(req, async () => {
    const examId = Number((await ctx.params).id);
    const body = await readJson(req);
    const row = paymentOf(examId, Number(body?.id));
    if (!row) return NextResponse.json({ message: 'Payment not found.' }, { status: 404 });
    let message = '';
    if (body?.action === 'resend') {
      if (!mailerConfigured()) return NextResponse.json({ message: 'Email isn’t set up on the server yet.' }, { status: 503 });
      if (row.status !== 'paid') return NextResponse.json({ message: 'Only students who paid get the exam link.' }, { status: 400 });
      resendLink(row.id);
      message = `Sending the exam link to ${row.email}.`;
    } else if (body?.action === 'check') {
      try {
        const now = await settle(row.orderId);
        message = now?.status === 'paid' ? `${row.email} has paid.` : now?.status === 'refunded' ? `The payment from ${row.email} was refunded.` : `Razorpay has no completed payment from ${row.email}.`;
      } catch (error) {
        console.error('Payment check failed', row.orderId, error);
        return NextResponse.json({ message: 'Razorpay did not answer. Please try again in a minute.' }, { status: 502 });
      }
    } else return NextResponse.json({ message: 'Bad request.' }, { status: 400 });
    return NextResponse.json({ message, payments: listPayments(examId) });
  });
}
