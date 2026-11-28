import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { AUTH_COOKIE } from '@/lib/auth';

// POST only, so another site cannot log users out with a simple link or image.
export async function POST() {
  (await cookies()).set(AUTH_COOKIE, '', { httpOnly: true, expires: new Date(0), path: '/' });
  return NextResponse.json({ message: 'Logged out' });
}
