import jwt, { type Secret, type SignOptions } from 'jsonwebtoken';

export const AUTH_COOKIE = 'token';
export const AUTH_MAX_AGE = 7 * 24 * 60 * 60;

function secret(): Secret {
  const value = process.env.JWT_SECRET;
  if (!value) throw new Error('JWT_SECRET is not configured');
  return value;
}

export function signToken(userId: string): string {
  const expiresIn = (process.env.JWT_EXPIRES_IN as SignOptions['expiresIn']) || '7d';
  return jwt.sign({ id: userId }, secret(), { expiresIn });
}

/** Returns the user id for a valid token, or null. Never throws. */
export function verifyToken(token: string | undefined): string | null {
  if (!token || !process.env.JWT_SECRET) return null;
  try {
    const decoded = jwt.verify(token, secret());
    return typeof decoded === 'object' && typeof decoded.id === 'string' ? decoded.id : null;
  } catch {
    return null;
  }
}

export const authCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  maxAge: AUTH_MAX_AGE,
  path: '/',
};
