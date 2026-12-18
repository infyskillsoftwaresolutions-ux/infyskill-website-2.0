import { notFound } from 'next/navigation';
import ExamEditor from '@/components/admin/ExamEditor';
import ExamPayments from '@/components/admin/ExamPayments';
import ExamResults from '@/components/admin/ExamResults';
import { requireAdminPage } from '@/lib/server/auth';
import { CATEGORIES, getExamById, listRegistrations, unsentCount } from '@/lib/server/exams-store';
import { listPayments } from '@/lib/server/payments';
import { payMode } from '@/lib/server/razorpay';
import { mailerConfigured } from '@/lib/mailer';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Exam' };

const when = (iso: string) =>
  new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' });

export default async function ExamPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdminPage();
  const exam = getExamById(Number((await params).id));
  if (!exam) notFound();
  const regs = listRegistrations(exam.id);
  const payments = listPayments(exam.id);
  return (
    <>
      <ExamEditor exam={exam} categories={CATEGORIES} payMode={payMode()} />
      {(exam.feePaise > 0 || payments.length > 0) && <ExamPayments examId={exam.id} initial={payments} mode={payMode()} />}
      <div style={{ marginTop: 16 }}>
        <ExamResults examId={exam.id} passPercent={exam.passPercent} paid={exam.feePaise > 0} unsent={unsentCount(exam.id)} mailReady={mailerConfigured()} />
      </div>
      <section className="card" style={{ marginTop: 16 }}>
        <div className="card-h"><h2>Registered students ({regs.length})</h2></div>
        {regs.length === 0 ? (
          <p className="sub">No one has registered on the website yet.</p>
        ) : (
          <div className="tbl-wrap">
            <table>
              <thead><tr><th>Name</th><th>Email</th><th>Mobile</th><th>Registered</th><th>Result</th><th>Certificate</th></tr></thead>
              <tbody>
                {regs.map(r => (
                  <tr key={r.id}>
                    <td><span className="nm">{r.name}</span>{r.status === 'paid' && <div className="cl">Paid ₹{r.amountPaise / 100}</div>}{r.status === 'refunded' && <div className="cl">Refunded</div>}</td>
                    <td>{r.email}</td>
                    <td>{r.phone || '—'}</td>
                    <td className="cl">{when(r.createdAt)}</td>
                    <td>{r.result === 'passed' ? <span className="ok">Passed · {r.percent}%</span> : r.result === 'failed' ? <span className="rv">Not passed · {r.percent}%</span> : <span className="fl no">Waiting</span>}</td>
                    <td className="id">{r.certId ?? ''}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
