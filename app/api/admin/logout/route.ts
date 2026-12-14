import { NextResponse } from 'next/server';
import { currentAdmin, signOut } from '@/lib/server/auth';
import { logActivity } from '@/lib/server/db';
import { sameOrigin } from '@/lib/server/admin-api';

export const runtime = 'nodejs';

export async function POST(req: Request) {
  if (!sameOrigin(req)) return NextResponse.json({ message: 'Blocked request.' }, { status: 403 });
  const admin = await currentAdmin();
  await signOut();
  if (admin) logActivity(admin.email, 'signed out');
  return NextResponse.json({ ok: true });
}
