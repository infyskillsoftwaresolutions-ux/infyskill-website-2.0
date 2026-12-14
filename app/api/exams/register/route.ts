import { NextResponse } from 'next/server';
import { sameOrigin } from '@/lib/server/admin-api';
import { EMAIL, getExamBySlug, isOpen, registerFree } from '@/lib/server/exams-store';

export const runtime = 'nodejs';

// A few registrations per address per 10 minutes is plenty for a real student.
const hits = new Map<string, number[]>();
function tooMany(ip: string): boolean {
  const now = Date.now();
  const list = (hits.get(ip) ?? []).filter(t => now - t < 10 * 60_000);
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return list.length > 8;
}

const clean = (v: unknown, max: number) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '');

/** A student registers for an exam. Free exams answer with the InfyTrak link. */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return NextResponse.json({ message: 'Blocked request.' }, { status: 403 });
  const ip = (req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() || 'local';
  if (tooMany(ip)) return NextResponse.json({ message: 'Too many tries. Please wait a few minutes.' }, { status: 429 });
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const exam = getExamBySlug(clean(body?.slug, 80));
  if (!exam || !isOpen(exam)) return NextResponse.json({ message: 'This exam is not open right now.' }, { status: 404 });

  const name = clean(body?.name, 80);
  const email = clean(body?.email, 120).toLowerCase();
  const phone = clean(body?.phone, 20).replace(/[^\d+]/g, '');
  const errors: Record<string, string> = {};
  if (name.length < 3 || !/\p{L}/u.test(name)) errors.name = 'Enter your full name as it should appear on the certificate.';
  if (!EMAIL.test(email)) errors.email = 'Enter a valid email.';
  if (phone && !/^\+?\d{10,13}$/.test(phone)) errors.phone = 'Enter a 10-digit mobile number.';
  if (Object.keys(errors).length) return NextResponse.json({ message: 'Please check the marked fields.', errors }, { status: 400 });

  if (exam.feePaise > 0) {
    return NextResponse.json({ message: 'Online payment for this exam opens soon. Please check back shortly.' }, { status: 503 });
  }
  registerFree(exam, { name, email, phone, ip });
  return NextResponse.json({ url: exam.infytrakUrl });
}
