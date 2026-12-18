import Link from 'next/link';
import { requireAdminPage } from '@/lib/server/auth';
import { closedReason, listForms } from '@/lib/server/forms-store';
import { TypeTag } from '@/components/admin/bits';
import CopyLink from '@/components/admin/CopyLink';
import { site } from '@/lib/site';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Forms' };

export default async function FormsPage() {
  await requireAdminPage();
  const forms = listForms();
  return (
    <>
      <div className="adm-hd">
        <div>
          <h1>Forms</h1>
          <p className="sub">Collect student details with a link or QR code, then create certificates from the responses.</p>
        </div>
        <div className="adm-btns"><Link className="btn p" href="/admin/forms/new">+ Create a form</Link></div>
      </div>
      <div className="card">
        {forms.length === 0 ? (
          <p className="sub" style={{ padding: '18px 0', textAlign: 'center' }}>No forms yet. Press <b>Create a form</b> to make the first one.</p>
        ) : (
          <div className="tbl-wrap">
            <table>
              <thead><tr><th>Form</th><th>Type</th><th>Status</th><th>Responses</th><th>To check</th><th>Certificates</th><th>Actions</th></tr></thead>
              <tbody>
                {forms.map(f => {
                  const closed = closedReason(f);
                  return (
                    <tr key={f.id}>
                      <td><Link href={f.status === 'draft' ? `/admin/forms/${f.id}` : `/admin/forms/${f.id}/responses`}><span className="nm">{f.title}</span><div className="cl">/f/{f.slug}</div></Link></td>
                      <td>{f.kind === 'blank' ? <span className="tag none">Blank</span> : <TypeTag type={f.kind} />}</td>
                      <td>{f.status === 'draft' ? <span className="fl no">Draft</span> : !closed ? <span className="ok">● Open</span> : <span className="fl no">{closed === 'full' ? 'Full' : 'Closed'}</span>}</td>
                      <td>{f.responses}</td>
                      <td>{f.fresh}</td>
                      <td>{f.kind === 'blank' ? '—' : f.issued}</td>
                      <td>
                        <div className="adm-btns" style={{ flexWrap: 'nowrap' }}>
                          <Link className="btn sm" href={`/admin/forms/${f.id}`}>Edit</Link>
                          {f.status !== 'draft' && <CopyLink url={`${site.url}/f/${f.slug}`} />}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
