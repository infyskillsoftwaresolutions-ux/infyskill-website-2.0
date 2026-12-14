import { redirect } from 'next/navigation';
import { currentAdmin } from '@/lib/server/auth';
import SignIn from '@/components/admin/SignIn';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Sign in' };

export default async function LoginPage() {
  if (await currentAdmin()) redirect('/admin');
  return <SignIn />;
}
