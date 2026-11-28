import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import connectDB from '@/lib/db';
import User from '@/models/User';
import { AUTH_COOKIE, verifyToken } from '@/lib/auth';

export const runtime = 'nodejs';

export async function GET() {
  const userId = verifyToken((await cookies()).get(AUTH_COOKIE)?.value);
  if (!userId) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });

  try {
    await connectDB();
    const user = await User.findById(userId).select('name email createdAt');
    if (!user) return NextResponse.json({ message: 'User not found' }, { status: 404 });
    return NextResponse.json({ user });
  } catch (error) {
    console.error('Profile error', error);
    return NextResponse.json({ message: 'Unable to load profile.' }, { status: 500 });
  }
}
