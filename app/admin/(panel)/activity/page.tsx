import Link from 'next/link';
import { activityPage } from '@/lib/server/certificates-store';
import { when } from '@/components/admin/bits';
import { requireAdminPage } from '@/lib/server/auth';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Activity log' };

export default async function ActivityPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  await requireAdminPage();
  const { page } = await searchParams;
  const data = activityPage(Number(page) || 1);
  return (
    <>
      <div className="adm-hd">
        <div>
          <h1>Activity log</h1>
          <div className="sub">Every sign-in and every change, who made it and when. It can’t be edited.</div>
        </div>
      </div>
      <section className="card">
        {data.rows.length ? data.rows.map(x => (
          <div className="act-row" key={x.id}><b>{x.actor}</b>{x.action} {x.detail}<span>{when(x.at)}</span></div>
        )) : <p className="sub">No activity yet.</p>}
      </section>
      {data.pages > 1 && (
        <div className="pg">
          <span>{data.total.toLocaleString('en-IN')} entries</span>
          <div className="btns">
            {data.page > 1 && <Link className="btn sm" href={`/admin/activity?page=${data.page - 1}`}>‹ Newer</Link>}
            <span style={{ alignSelf: 'center' }}>Page {data.page} of {data.pages}</span>
            {data.page < data.pages && <Link className="btn sm" href={`/admin/activity?page=${data.page + 1}`}>Older ›</Link>}
          </div>
        </div>
      )}
    </>
  );
}
