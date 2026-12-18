import { redirect } from 'next/navigation';
import { currentAdmin } from '@/lib/server/auth';
import LogoImage from '@/components/LogoImage';
import AdminNav from '@/components/admin/AdminNav';
import SignOutButton from '@/components/admin/SignOutButton';

export const dynamic = 'force-dynamic';

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const admin = await currentAdmin();
  if (!admin) redirect('/admin/login');
  const initials = (admin.name || admin.email).split(/[\s@.]+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('');
  return (
    <div className="adm-app">
      <header className="adm-top">
        <a href="/admin" className="adm-logo"><LogoImage height={40} /><small>Admin</small></a>
        <div className="adm-user">
          <span className="who">Signed in as {admin.email}</span>
          <span className="av" aria-hidden="true">{initials}</span>
          <SignOutButton />
        </div>
      </header>
      <AdminNav />
      <main className="adm-main">{children}</main>
    </div>
  );
}
