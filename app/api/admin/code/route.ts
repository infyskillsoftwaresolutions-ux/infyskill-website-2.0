import { NextResponse } from 'next/server';
import QRCode from 'qrcode';
import { confirmCode, pendingAdmin } from '@/lib/server/auth';
import { readJson, sameOrigin } from '@/lib/server/admin-api';
import { groupSecret, otpauthUrl } from '@/lib/server/totp';

export const runtime = 'nodejs';

/** First sign-in only: the QR code and key to add this account to an authenticator app. */
export async function GET() {
  const admin = await pendingAdmin();
  if (!admin) return NextResponse.json({ message: 'Please sign in again.' }, { status: 401 });
  if (admin.totpEnabled || !admin.totpSecret) return NextResponse.json({ setup: false });
  const url = otpauthUrl(admin.totpSecret, admin.email);
  const qr = await QRCode.toString(url, { type: 'svg', margin: 1, errorCorrectionLevel: 'M', color: { dark: '#0f172a', light: '#ffffff' } });
  return NextResponse.json({ setup: true, email: admin.email, qr, key: groupSecret(admin.totpSecret) });
}

export async function POST(req: Request) {
  if (!sameOrigin(req)) return NextResponse.json({ message: 'Blocked request.' }, { status: 403 });
  const body = await readJson(req);
  const code = typeof body?.code === 'string' ? body.code.slice(0, 12) : '';
  const result = await confirmCode(code);
  if (result === 'ok') return NextResponse.json({ ok: true });
  if (result === 'wrong') return NextResponse.json({ message: 'That code isn’t right. Check the app and try the newest code.' }, { status: 400 });
  if (result === 'locked') return NextResponse.json({ message: 'Too many wrong codes. Please sign in again.', restart: true }, { status: 429 });
  return NextResponse.json({ message: 'Your sign-in timed out. Please sign in again.', restart: true }, { status: 401 });
}
