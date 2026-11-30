'use client';

import { useMemo, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import GuideCardLink from './GuideCardLink';
import { categories, categoryOrder, type Branch, type GuideCard, type GuideCategory, type Level, type Year } from '@/lib/guides';

const BRANCHES: Branch[] = ['CSE', 'IT', 'ECE', 'EEE', 'Mechanical', 'Civil'];
const YEARS: [Year, string][] = [[1, '1st year'], [2, '2nd year'], [3, '3rd year'], [4, 'Final year']];
const LEVELS: Level[] = ['Beginner', 'Intermediate', 'Advanced'];

/** Guides home: search, category shortcuts, featured guides (passed in) and the filterable list. */
export default function GuideHub({ guides, popular, featured }: { guides: GuideCard[]; popular: { label: string; slug: string }[]; featured: ReactNode }) {
  const [query, setQuery] = useState('');
  const [type, setType] = useState<GuideCategory | 'all'>('all');
  const [branch, setBranch] = useState<Branch | ''>('');
  const [year, setYear] = useState<Year | 0>(0);
  const [level, setLevel] = useState<Level | ''>('');
  const listRef = useRef<HTMLElement>(null);

  const counts = useMemo(() => {
    const c = { roadmap: 0, exam: 0, certification: 0, topic: 0 } as Record<GuideCategory, number>;
    guides.forEach(g => c[g.category]++);
    return c;
  }, [guides]);

  const results = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    return guides.filter(g => {
      if (type !== 'all' && g.category !== type) return false;
      // An empty branch list means the guide suits every branch.
      if (branch && g.branches.length && !g.branches.includes(branch)) return false;
      if (year && !g.years.includes(year)) return false;
      if (level && g.level !== level) return false;
      if (!words.length) return true;
      const hay = [g.title, g.summary, categories[g.category].label, ...(g.keywords ?? [])].join(' ').toLowerCase();
      return words.every(w => hay.includes(w));
    });
  }, [guides, query, type, branch, year, level]);

  const filtered = type !== 'all' || branch || year || level || query;
  const showList = () => listRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const reset = () => { setQuery(''); setType('all'); setBranch(''); setYear(0); setLevel(''); };

  return (
    <>
      <section className="gd-hero">
        <div className="is-wrap">
          <span className="is-eyebrow">📘 InfySkill Guides · Free for every student</span>
          <h1 className="is-h1">Know exactly <em>what to learn</em>, <span className="is-o">step by step.</span></h1>
          <p className="is-lead">Career roadmaps, placement exam patterns and certification paths, from scratch to job-ready, written by our trainers.</p>
          <form className="gd-search" role="search" onSubmit={e => { e.preventDefault(); showList(); }}>
            <span aria-hidden="true">🔍</span>
            <label className="is-sr" htmlFor="gd-q">Search guides</label>
            <input id="gd-q" type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Search “TCS NQT”, “AWS”, “Java developer”…" autoComplete="off" />
            <button className="is-btn is-btn-blue is-btn-sm" type="submit">Search</button>
          </form>
          <div className="gd-pop">
            <span>Popular:</span>
            {popular.map(p => <Link key={p.slug} href={`/guides/${p.slug}`}>{p.label}</Link>)}
          </div>
          <div className="gd-cats">
            {categoryOrder.map(c => (
              <button key={c} type="button" className={`gd-cat t-${c}`} onClick={() => { setType(c); showList(); }}>
                <i aria-hidden="true">{categories[c].icon}</i>
                <b>{categories[c].plural}</b>
                <small>{categories[c].text}</small>
                <span className="n">{counts[c] ? `${counts[c]} guide${counts[c] > 1 ? 's' : ''} →` : 'Coming soon'}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {featured}

      <section className="gd-sec" id="all" ref={listRef}>
        <div className="is-wrap">
          <div className="gd-sh">
            <h2>All guides</h2>
            <span aria-live="polite">{results.length} guide{results.length === 1 ? '' : 's'}</span>
          </div>
          <div className="gd-filters">
            <div className="gd-types" role="group" aria-label="Guide type">
              <button type="button" className={type === 'all' ? 'on' : ''} aria-pressed={type === 'all'} onClick={() => setType('all')}>All</button>
              {categoryOrder.map(c => (
                <button key={c} type="button" className={type === c ? 'on' : ''} aria-pressed={type === c} onClick={() => setType(c)}>
                  <span aria-hidden="true">{categories[c].icon}</span> {categories[c].plural.replace('Global ', '').replace('Career ', '')}
                </button>
              ))}
            </div>
            <div className="gd-selects">
              <label><span className="is-sr">Branch</span>
                <select value={branch} onChange={e => setBranch(e.target.value as Branch | '')}>
                  <option value="">Branch: All</option>
                  {BRANCHES.map(b => <option key={b} value={b}>{b}</option>)}
                </select>
              </label>
              <label><span className="is-sr">Year</span>
                <select value={year} onChange={e => setYear(Number(e.target.value) as Year | 0)}>
                  <option value={0}>Year: All</option>
                  {YEARS.map(([y, l]) => <option key={y} value={y}>{l}</option>)}
                </select>
              </label>
              <label><span className="is-sr">Level</span>
                <select value={level} onChange={e => setLevel(e.target.value as Level | '')}>
                  <option value="">Level: All</option>
                  {LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
                </select>
              </label>
            </div>
          </div>
          {results.length ? (
            <div className="gd-grid">{results.map(g => <GuideCardLink key={g.slug} guide={g} />)}</div>
          ) : (
            <div className="gd-empty">
              <b>No guides match yet.</b>
              <p>We add new guides every month. Try other filters, or ask us on WhatsApp and we&apos;ll guide you personally.</p>
              <button type="button" className="is-btn is-btn-line is-btn-sm" onClick={reset}>Clear filters</button>
            </div>
          )}
          {filtered && results.length > 0 && (
            <button type="button" className="gd-clear" onClick={reset}>Clear filters</button>
          )}
        </div>
      </section>
    </>
  );
}
