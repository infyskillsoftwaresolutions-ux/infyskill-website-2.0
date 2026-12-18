import { NextResponse } from 'next/server';
import { sameOrigin } from '@/lib/server/admin-api';
import { clientKey, rateLimit } from '@/lib/rate-limit';
import { EMAIL, getExamBySlug, isOpen, registerFree } from '@/lib/server/exams-store';
import { startPayment } from '@/lib/server/payments';
import { payMode, publicKey } from '@/lib/server/razorpay';
import { currentAdmin } from '@/lib/server/auth';

export const runtime = 'nodejs';

const clean = (v: unknown, max: number) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '');

/** A student registers for an exam. Free exams answer with the InfyTrak link, paid ones with the order to pay. */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return NextResponse.json({ message: 'Blocked request.' }, { status: 403 });
  const ip = (req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() || 'local';
  // A whole classroom shares one internet address, so this only stops automated floods.
  if (!rateLimit(clientKey(req, 'exam-register'), 400, 10 * 60_000)) return NextResponse.json({ message: 'Too many tries. Please wait a few minutes.' }, { status: 429 });
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const exam = getExamBySlug(clean(body?.slug, 80));
  if (!exam || !isOpen(exam)) return NextResponse.json({ message: 'This exam is not open right now.' }, { status: 404 });

  const name = clean(body?.name, 80);
  const email = clean(body?.email, 120).toLowerCase();
  const phone = clean(body?.phone, 20).replace(/[^\d+]/g, '');
  const errors: Record<string, string> = {};
  if (name.length < 3 || !/\p{L}/u.test(name)) errors.name = 'Enter your full name as it should appear on the certificate.';
  if (!EMAIL.test(email)) errors.email = 'Enter a valid email.';
  if ((phone || exam.feePaise > 0) && !/^\+?\d{10,13}$/.test(phone)) errors.phone = 'Enter a 10-digit mobile number.';
  if (Object.keys(errors).length) return NextResponse.json({ message: 'Please check the marked fields.', errors }, { status: 400 });

  if (exam.feePaise > 0) {
    // With test keys a "payment" costs nothing, so only signed-in staff may try it.
    const mode = payMode();
    if (mode === 'off' || (mode === 'test' && !(await currentAdmin())))
      return NextResponse.json({ message: 'Online payment for this exam opens soon. Please check back shortly.' }, { status: 503 });
    try {
      const started = await startPayment(exam, { name, email, phone, ip });
      if ('orderId' in started) return NextResponse.json({ orderId: started.orderId, keyId: publicKey(), amount: exam.feePaise, title: exam.title });
      return NextResponse.json({
        done: started.already === 'passed'
          ? 'This email has already passed this exam.'
          : 'This email has already paid for this exam, so you don’t need to pay again. The exam link is in that inbox (check Spam too).',
      });
    } catch (error) {
      console.error('Could not start payment', error);
      return NextResponse.json({ message: 'The payment could not be started. No money was taken. Please try again in a minute.' }, { status: 502 });
    }
  }
  registerFree(exam, { name, email, phone, ip });
  return NextResponse.json({ url: exam.infytrakUrl });
}
