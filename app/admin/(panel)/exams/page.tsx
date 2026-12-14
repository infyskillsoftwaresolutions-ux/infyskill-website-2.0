import Link from 'next/link';
import { requireAdminPage } from '@/lib/server/auth';
import { isOpen, listExams } from '@/lib/server/exams-store';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Exams' };

export default async function ExamsPage() {
  await requireAdminPage();
  const exams = listExams();
  return (
    <>
      <div className="adm-hd">
        <div>
          <h1>Exams</h1>
          <p className="sub">Exams shown at infyskill.in/exams. Students write them on InfyTrak; upload the results here to issue certificates.</p>
        </div>
        <div className="adm-btns"><Link className="btn p" href="/admin/exams/new">+ Add exam</Link></div>
      </div>
      <div className="card">
        {exams.length === 0 ? (
          <p className="sub" style={{ padding: '18px 0', textAlign: 'center' }}>No exams yet. Make the test in InfyTrak, then press <b>Add exam</b>.</p>
        ) : (
          <div className="tbl-wrap">
            <table>
              <thead><tr><th>Exam</th><th>Status</th><th>Fee</th><th>Pass mark</th><th>Registered</th><th>Passed</th><th>Certificates</th></tr></thead>
              <tbody>
                {exams.map(e => (
                  <tr key={e.id}>
                    <td><Link href={`/admin/exams/${e.id}`}><span className="nm">{e.title}</span><div className="cl">{e.category} · /exams/{e.slug}</div></Link></td>
                    <td>
                      {e.status === 'published' ? (isOpen(e) ? <span className="ok">● On website</span> : <span className="fl no">Published, not open now</span>)
                        : e.status === 'closed' ? <span className="fl no">Closed</span> : <span className="fl no">Draft</span>}
                    </td>
                    <td>{e.feePaise ? `₹${e.feePaise / 100}` : 'Free'}</td>
                    <td>{e.passPercent}%</td>
                    <td>{e.registered}</td>
                    <td>{e.passed}</td>
                    <td>{e.issued}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
