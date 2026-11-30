import Link from 'next/link';
import { categories, formatDate, type GuideCard } from '@/lib/guides';

/** Card used in the guides list and "related guides". */
export default function GuideCardLink({ guide }: { guide: GuideCard }) {
  const cat = categories[guide.category];
  return (
    <Link className={`gd-card t-${guide.category}`} href={`/guides/${guide.slug}`}>
      <div className="gd-thumb" aria-hidden="true">
        <span className="gd-blob" />
        <b>{guide.cardTitle.split('\n').map((line, i) => <span key={i}>{line}</span>)}</b>
      </div>
      <div className="gd-cb">
        <span className={`gd-chip c-${guide.category}`}>{cat.icon} {cat.label}</span>
        <h3>{guide.title}</h3>
        <p>{guide.summary}</p>
        <div className="gd-meta">
          <span>⏱ {guide.duration ?? `${guide.readMinutes} min read`}</span>
          {guide.verified ? <span>✅ Checked {formatDate(guide.verified.date, true)}</span> : <span>📊 {guide.level}</span>}
        </div>
      </div>
    </Link>
  );
}
