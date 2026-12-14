import { NextResponse } from 'next/server';
import { signInWithPassword } from '@/lib/server/auth';
import { readJson, sameOrigin } from '@/lib/server/admin-api';
import { clientKey, rateLimit } from '@/lib/rate-limit';

export const runtime = 'nodejs';

export async function POST(req: Request) {
  if (!sameOrigin(req)) return NextResponse.json({ message: 'Blocked request.' }, { status: 403 });
  const body = await readJson(req);
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase().slice(0, 160) : '';
  const password = typeof body?.password === 'string' ? body.password.slice(0, 200) : '';
  if (!rateLimit(clientKey(req, 'admin-login'), 10, 15 * 60_000) || !rateLimit(`admin-login-email:${email}`, 8, 15 * 60_000)) {
    return NextResponse.json({ message: 'Too many tries. Please wait 15 minutes and try again.' }, { status: 429 });
  }
  if (!email || !password) return NextResponse.json({ message: 'Enter your email and password.' }, { status: 400 });

  const ip = req.headers.get('x-real-ip') || req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || '';
  const next = await signInWithPassword(email, password, ip, req.headers.get('user-agent') || '');
  if (!next) return NextResponse.json({ message: 'That email and password don’t match.' }, { status: 401 });
  return NextResponse.json({ next });
}
