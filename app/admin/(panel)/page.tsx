import Link from 'next/link';
import { requireAdminPage } from '@/lib/server/auth';
import { list, recentActivity, stats } from '@/lib/server/certificates-store';
import ImportSheet from '@/components/admin/ImportSheet';
import { TypeTag, when } from '@/components/admin/bits';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Overview' };

const COLORS = { internship: '#3d57e8', course: '#15803d', workshop: '#f97316', exam: '#7c3aed', none: '#cbd2df' } as const;
const pct = (n: number, total: number) => (total ? Math.round((n / total) * 100) : 0);

function greeting() {
  const h = Number(new Intl.DateTimeFormat('en-IN', { hour: 'numeric', hour12: false, timeZone: 'Asia/Kolkata' }).format(new Date()));
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
}

export default async function Overview() {
  const admin = await requireAdminPage();
  const s = stats();
  const latest = list({ pageSize: 5 }).rows;
  const activity = recentActivity(6);
  const today = new Intl.DateTimeFormat('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' }).format(new Date());
  const typed = s.byType.internship + s.byType.course + s.byType.workshop + s.byType.exam + s.byType.none;
  const a = pct(s.byType.internship, typed), b = a + pct(s.byType.course, typed), c = b + pct(s.byType.workshop, typed), e = c + pct(s.byType.exam, typed);
  const ring = `conic-gradient(${COLORS.internship} 0 ${a}%, ${COLORS.course} ${a}% ${b}%, ${COLORS.workshop} ${b}% ${c}%, ${COLORS.exam} ${c}% ${e}%, ${COLORS.none} ${e}% 100%)`;
  const maxYear = Math.max(1, ...s.byYear.map(y => y.internship + y.course + y.workshop + y.exam + y.none));
  const firstName = (admin.name || admin.email.split('@')[0]).split(' ')[0];

  return (
    <>
      <div className="adm-hd">
        <div>
          <h1>{greeting()}, {firstName}</h1>
          <div className="sub">{today} · everything here updates live</div>
        </div>
        <div className="adm-btns">
          <Link className="btn" href="/admin/bulk">⬆️ Bulk upload</Link>
          <Link className="btn p" href="/admin/certificates?new=1">+ Add certificate</Link>
        </div>
      </div>

      <ImportSheet empty={s.total === 0} />

      <div className="stats">
        <div className="st"><small>Total certificates</small><b>{s.total.toLocaleString('en-IN')}</b><span className="up">{s.thisYear} issued in {new Date().getFullYear()}</span></div>
        <div className="st" style={{ ['--c' as string]: COLORS.internship }}><small>Internships</small><b>{s.byType.internship}</b><span>{pct(s.byType.internship, s.valid)}% of all</span></div>
        <div className="st" style={{ ['--c' as string]: COLORS.course }}><small>Courses</small><b>{s.byType.course}</b><span>{pct(s.byType.course, s.valid)}% of all</span></div>
        <div className="st" style={{ ['--c' as string]: '#c2561d' }}><small>Workshops</small><b>{s.byType.workshop}</b><span>{pct(s.byType.workshop, s.valid)}% of all</span></div>
        <div className="st" style={{ ['--c' as string]: '#7c3aed' }}><small>With a PDF link</small><b>{s.valid - s.attention.noLink}</b><span>{pct(s.valid - s.attention.noLink, s.valid)}% of valid ones</span></div>
      </div>

      <div className="cards two">
        <section className="card">
          <div className="card-h"><h2>Certificates issued, by year</h2></div>
          <div className="legend">
            <span><i style={{ background: COLORS.internship }} />Internship</span>
            <span><i style={{ background: COLORS.course }} />Course</span>
            <span><i style={{ background: COLORS.workshop }} />Workshop</span>
            {s.byType.exam > 0 && <span><i style={{ background: COLORS.exam }} />Exam</span>}
          </div>
          {s.byYear.length ? (
            <>
              <div className="ychart">
                {s.byYear.map(y => {
                  const total = y.internship + y.course + y.workshop + y.exam + y.none;
                  const h = (n: number) => `${(n / maxYear) * 170}px`;
                  return (
                    <div className="ycol" key={y.year} title={`${y.year}: ${y.internship} internships, ${y.course} courses, ${y.workshop} workshops`}>
                      <span className="n">{total}</span>
                      <div className="bar">
                        <span style={{ height: h(y.internship), background: COLORS.internship }} />
                        <span style={{ height: h(y.course), background: COLORS.course }} />
                        <span style={{ height: h(y.workshop), background: COLORS.workshop }} />
                        <span style={{ height: h(y.exam), background: COLORS.exam }} />
                        <span style={{ height: h(y.none), background: COLORS.none }} />
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="ylabels">{s.byYear.map(y => <span key={y.year}>{y.year}</span>)}</div>
            </>
          ) : (
            <p className="sub">No certificates with dates yet.</p>
          )}
        </section>

        <section className="card">
          <div className="card-h"><h2>By type</h2><Link href="/admin/certificates">Open list →</Link></div>
          <div className="donut">
            <div className="ring" style={{ background: typed ? ring : '#eef0f5' }}>
              <div><span><b>{s.valid}</b><small>valid</small></span></div>
            </div>
            <div className="dl">
              <div><i style={{ background: COLORS.internship }} />Internship<span>{s.byType.internship}</span><em>{pct(s.byType.internship, typed)}%</em></div>
              <div><i style={{ background: COLORS.course }} />Course<span>{s.byType.course}</span><em>{pct(s.byType.course, typed)}%</em></div>
              <div><i style={{ background: COLORS.workshop }} />Workshop<span>{s.byType.workshop}</span><em>{pct(s.byType.workshop, typed)}%</em></div>
              {s.byType.exam > 0 && <div><i style={{ background: COLORS.exam }} />Exam<span>{s.byType.exam}</span><em>{pct(s.byType.exam, typed)}%</em></div>}
              {s.byType.none > 0 && <div><i style={{ background: COLORS.none }} />Not set<span>{s.byType.none}</span><em>{pct(s.byType.none, typed)}%</em></div>}
            </div>
          </div>
          {s.revoked > 0 && <p className="note-ok" style={{ background: '#fdecec', color: '#991b1b' }}>{s.revoked} revoked certificate{s.revoked === 1 ? '' : 's'} (not counted above)</p>}
        </section>
      </div>

      <div className="cards two">
        <section className="card">
          <div className="card-h"><h2>Latest certificates</h2><Link href="/admin/certificates">View all →</Link></div>
          {latest.length ? (
            <div className="tbl-wrap">
              <table>
                <tbody>
                  {latest.map(r => (
                    <tr key={r.id}>
                      <td className="id">{r.certId}</td>
                      <td><div className="nm">{r.name}</div><div className="cl">{r.designation}</div></td>
                      <td><TypeTag type={r.type} /></td>
                      <td className="cl">{r.programme}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="sub">Nothing here yet.</p>
          )}
        </section>

        <section className="card att">
          <div className="card-h"><h2>Needs attention</h2></div>
          <Link href="/admin/certificates?status=nolink"><i>📄</i>Certificates without a PDF link<b className={s.attention.noLink ? 'w' : 'k'}>{s.attention.noLink}</b></Link>
          <Link href="/admin/certificates?year=none"><i>📅</i>Dates without a year<b className={s.attention.noYear ? 'w' : 'k'}>{s.attention.noYear}</b></Link>
          <Link href="/admin/certificates?type=none"><i>🏷️</i>Certificates without a type<b className={s.attention.noType ? 'w' : 'k'}>{s.attention.noType}</b></Link>
          <Link href="/admin/certificates?status=revoked"><i>⛔</i>Revoked certificates<b className="k" style={{ background: '#f1f3f7', color: '#5b6478' }}>{s.revoked}</b></Link>
        </section>
      </div>

      <section className="card">
        <div className="card-h"><h2>Recent activity</h2><Link href="/admin/activity">Activity log →</Link></div>
        {activity.length ? activity.map(x => (
          <div className="act-row" key={x.id}><b>{x.actor.split('@')[0]}{x.actor.includes('@') ? '@' : ''}</b>{x.action} {x.detail}<span>{when(x.at)}</span></div>
        )) : <p className="sub">No activity yet.</p>}
      </section>
    </>
  );
}
