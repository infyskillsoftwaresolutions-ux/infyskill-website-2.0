'use client';

import { useState } from 'react';
import Link from 'next/link';

export type ExamCard = {
  slug: string;
  title: string;
  category: string;
  summary: string;
  topics: string[];
  questions: number;
  durationMin: number;
  passPercent: number;
  feePaise: number;
};

export default function ExamCards({ exams }: { exams: ExamCard[] }) {
  const categories = [...new Set(exams.map(e => e.category))];
  const [filter, setFilter] = useState('all');
  const shown = exams.filter(e =>
    filter === 'all' ? true : filter === 'free' ? !e.feePaise : filter === 'paid' ? e.feePaise > 0 : e.category === filter,
  );
  const chips: [string, string][] = [['all', 'All exams'], ['free', 'Free'], ['paid', 'Paid'], ...categories.map(c => [c, c] as [string, string])];

  if (!exams.length) {
    return <div className="ex-empty">New certification exams are coming soon. Check back shortly, or follow us for the announcement.</div>;
  }
  return (
    <>
      <div className="ex-tools" role="group" aria-label="Filter exams">
        {chips.map(([id, label]) => (
          <button key={id} type="button" className="ex-chip" aria-pressed={filter === id} onClick={() => setFilter(id)}>{label}</button>
        ))}
        <span className="ex-count">{exams.length} exam{exams.length === 1 ? '' : 's'} open now</span>
      </div>
      <div className="ex-grid">
        {shown.map(e => {
          const free = !e.feePaise;
          return (
            <Link key={e.slug} href={`/exams/${e.slug}`} className="ex-card">
              <div className={`ex-ban${free ? ' free' : ''}`}>
                <small>InfySkill · Certificate exam</small>
                <span className="pt">{free ? 'FREE' : `₹${e.feePaise / 100}`}</span>
                <h3>{e.title}</h3>
              </div>
              <div className="ex-body">
                {e.summary && <p>{e.summary}</p>}
                <div className="ex-facts">
                  <div>Questions<b>{e.questions}</b></div>
                  <div>Duration<b>{e.durationMin} min</b></div>
                  <div>Pass mark<b>{e.passPercent}%</b></div>
                </div>
                {e.topics.length > 0 && <div className="ex-tp">{e.topics.slice(0, 6).map(t => <span key={t}>{t}</span>)}</div>}
                <span className={`ex-cta${free ? ' free' : ''}`}>{free ? 'Start free exam →' : 'View exam & register →'}</span>
              </div>
            </Link>
          );
        })}
      </div>
    </>
  );
}
