import Link from 'next/link';
import { getGuide } from '@/content/guides';
import { formatDate } from '@/lib/guides';

const fact = (facts: [string, string][], key: string) => facts.find(([k]) => k === key)?.[1];

/**
 * Hero picture for /guides: a sample roadmap card plus exam and certification cards.
 * Built from real guide data so the numbers always match the guides they link to.
 */
export default function HeroVisual() {
  const road = getGuide('full-stack-developer-roadmap');
  const exam = getGuide('tcs-nqt-exam-pattern');
  const cert = getGuide('aws-cloud-practitioner-roadmap');
  const roadmap = road?.sections.find(s => s.type === 'roadmap');
  if (!road || roadmap?.type !== 'roadmap') return null;

  // Sample progress: phase 1 finished, first task of phase 2 ticked.
  const phases = roadmap.phases.slice(0, 4);
  const total = roadmap.phases.reduce((n, p) => n + p.tasks.length, 0);
  const done = roadmap.phases[0].tasks.length + 1;

  return (
    <div className="gd-hv">
      <div className="gd-hv-glow" aria-hidden="true" />

      <Link className="gd-hv-card gd-hv-road" href={`/guides/${road.slug}`} aria-label={`Sample: ${road.title}`}>
        <div className="top">
          <b>🗺️ {road.cardTitle.replace('\n', ' ')}</b>
          {road.duration && <span className="gd-chip c-roadmap">{road.duration}</span>}
        </div>
        <div className="prog" aria-hidden="true">
          <div className="gd-bar"><i style={{ width: `${(done / total) * 100}%` }} /></div>
          {done} / {total} steps
        </div>
        <ol className="tl" aria-hidden="true">
          {phases.map((p, i) => (
            <li key={p.title} className={i === 0 ? 'done' : i === 1 ? 'now' : 'later'}>
              <div className="ph">
                <span className="dot">{i === 0 ? '✓' : i + 1}</span>
                <span className="t">{p.title}</span>
                <small>{i === 1 ? 'You are here' : p.when}</small>
              </div>
              {i === 1 && (
                <ul className="tasks">
                  {p.tasks.slice(0, 3).map((t, ti) => (
                    <li key={t}><span className={`ck${ti === 0 ? ' y' : ''}`} /><span className="t">{t.split(':')[0]}</span></li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ol>
      </Link>

      {exam && (
        <Link className="gd-hv-card gd-hv-exam" href={`/guides/${exam.slug}`} aria-label={exam.title}>
          <span className="gd-chip c-exam">📝 {exam.cardTitle.replace('\n', ' ')}</span>
          <dl>
            {['Total time', 'Negative marking', 'Parts'].map(k => {
              const v = fact(exam.facts, k);
              return v ? <div key={k}><dt>{k}</dt><dd>{v}</dd></div> : null;
            })}
          </dl>
        </Link>
      )}

      {cert && (
        <Link className="gd-hv-card gd-hv-cert" href={`/guides/${cert.slug}`} aria-label={cert.title}>
          <i aria-hidden="true">☁️</i>
          <span>
            <b>{cert.cardTitle.replace('\n', ' ')}</b>
            <small>Certification · {cert.duration}</small>
          </span>
        </Link>
      )}

      {exam?.verified && (
        <span className="gd-hv-card gd-hv-tick">✅ Last checked {formatDate(exam.verified.date, true)}</span>
      )}
    </div>
  );
}
