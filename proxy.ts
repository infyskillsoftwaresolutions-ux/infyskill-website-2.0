import { NextRequest, NextResponse } from 'next/server';
import { AUTH_COOKIE, verifyToken } from '@/lib/auth';

// Next.js 16 "proxy" (formerly middleware). Verifies the session token's
// signature instead of only checking that a cookie exists.
export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const signedIn = verifyToken(req.cookies.get(AUTH_COOKIE)?.value) !== null;

  if (pathname.startsWith('/dashboard') && !signedIn) {
    return NextResponse.redirect(new URL('/login', req.url));
  }
  if ((pathname === '/login' || pathname === '/signup') && signedIn) {
    return NextResponse.redirect(new URL('/dashboard', req.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard/:path*', '/login', '/signup'],
};
