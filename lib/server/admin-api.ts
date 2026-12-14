// Shared checks for /api/admin/* routes.
import { NextResponse } from 'next/server';
import { currentAdmin, type Admin } from './auth';

/** Same-origin check for requests that change data (defence on top of SameSite=Strict cookies). */
export function sameOrigin(req: Request): boolean {
  const origin = req.headers.get('origin');
  if (!origin) return req.method === 'GET';
  try {
    const host = req.headers.get('x-forwarded-host') || req.headers.get('host');
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

type Handler = (admin: Admin) => Promise<Response> | Response;

/** Runs the handler only for a signed-in admin; otherwise 401/403. */
export async function withAdmin(req: Request, handler: Handler): Promise<Response> {
  if (req.method !== 'GET' && !sameOrigin(req)) return NextResponse.json({ message: 'Blocked request.' }, { status: 403 });
  const admin = await currentAdmin();
  if (!admin) return NextResponse.json({ message: 'Please sign in again.' }, { status: 401 });
  try {
    return await handler(admin);
  } catch (error) {
    console.error('Admin API error', error);
    return NextResponse.json({ message: 'Something went wrong. Please try again.' }, { status: 500 });
  }
}

export async function readJson(req: Request): Promise<Record<string, unknown> | null> {
  try {
    const body = await req.json();
    return body && typeof body === 'object' ? (body as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}
