import { listAdmins, requireAdminPage } from '@/lib/server/auth';
import { when } from '@/components/admin/bits';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Staff access' };

export default async function StaffPage() {
  await requireAdminPage();
  const admins = listAdmins();
  return (
    <>
      <div className="adm-hd">
        <div>
          <h1>Staff access</h1>
          <div className="sub">Who can sign in here. Every login needs a password and a code from the person’s phone.</div>
        </div>
      </div>
      <section className="card">
        <div className="tbl-wrap">
          <table>
            <thead><tr><th>Name</th><th>Email</th><th>Phone app</th><th>Last sign-in</th><th>Status</th></tr></thead>
            <tbody>
              {admins.map(a => (
                <tr key={a.id}>
                  <td className="nm">{a.name || '—'}</td>
                  <td>{a.email}</td>
                  <td>{a.totpEnabled ? <span className="ok">● Set up</span> : <span className="cl">Not yet</span>}</td>
                  <td className="cl">{a.lastLoginAt ? when(a.lastLoginAt) : 'Never'}</td>
                  <td>{a.disabled ? <span className="rv">● Removed</span> : <span className="ok">● Active</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="hint" style={{ marginTop: 14 }}>
          To add someone, change a password or reset a lost phone, the person who manages the server runs{' '}
          <code>node scripts/admin.mjs</code> on the server. Passwords are never typed or shown on this page.
        </p>
      </section>
    </>
  );
}
