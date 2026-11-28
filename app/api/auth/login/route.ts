import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import connectDB from '@/lib/db';
import User from '@/models/User';
import { AUTH_COOKIE, authCookieOptions, signToken } from '@/lib/auth';
import { clientKey, rateLimit } from '@/lib/rate-limit';

export const runtime = 'nodejs';

export async function POST(req: Request) {
  if (!rateLimit(clientKey(req, 'login'), 10, 15 * 60 * 1000)) {
    return NextResponse.json({ message: 'Too many attempts. Please try again in a few minutes.' }, { status: 429 });
  }

  try {
    const { email, password } = await req.json();
    if (typeof email !== 'string' || typeof password !== 'string' || !email || !password) {
      return NextResponse.json({ message: 'Email and password are required' }, { status: 400 });
    }

    await connectDB();
    const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return NextResponse.json({ message: 'Invalid email or password' }, { status: 401 });
    }

    (await cookies()).set(AUTH_COOKIE, signToken(String(user._id)), authCookieOptions);

    return NextResponse.json({
      message: 'Login successful',
      user: { id: user._id, name: user.name, email: user.email },
    });
  } catch (error) {
    console.error('Login error', error);
    return NextResponse.json({ message: 'Unable to sign in right now.' }, { status: 500 });
  }
}
