'use client';

import { useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import Link from 'next/link';
import GuideCardLink from './GuideCardLink';
import { categories, categoryOrder, type Branch, type GuideCard, type GuideCategory, type Level, type Year } from '@/lib/guides';

const BRANCHES: Branch[] = ['CSE', 'IT', 'ECE', 'EEE', 'Mechanical', 'Civil'];
const YEARS: [Year, string][] = [[1, '1st year'], [2, '2nd year'], [3, '3rd year'], [4, 'Final year']];
const LEVELS: Level[] = ['Beginner', 'Intermediate', 'Advanced'];

const isCategory = (v: string | null): v is GuideCategory => !!v && v in categories;

/** Link for a category, e.g. /guides?type=exam#all (shareable; also crawlable). */
export const categoryHref = (c: GuideCategory) => `/guides?type=${c}#all`;

// Tiny store over the address bar's query string: replaceState (no reload, no extra history entries) + notify.
const urlListeners = new Set<() => void>();
function subscribeUrl(cb: () => void) {
  urlListeners.add(cb);
  window.addEventListener('popstate', cb);
  return () => {
    urlListeners.delete(cb);
    window.removeEventListener('popstate', cb);
  };
}
function setParam(key: string, value: string) {
  const url = new URL(window.location.href);
  if (value) url.searchParams.set(key, value);
  else url.searchParams.delete(key);
  if (url.href === window.location.href) return;
  window.history.replaceState(window.history.state, '', url);
  urlListeners.forEach(l => l());
}

/** Guides home: search, category shortcuts, featured guides (passed in) and the filterable list. */
export default function GuideHub({ guides, popular, featured, visual }: { guides: GuideCard[]; popular: { label: string; slug: string }[]; featured: ReactNode; visual?: ReactNode }) {
  // Type and search live in the address bar (?type=exam&q=tcs), so filtered views can be shared as links.
  const search = useSyncExternalStore(subscribeUrl, () => window.location.search, () => '');
  const params = useMemo(() => new URLSearchParams(search), [search]);
  const rawType = params.get('type');
  const type: GuideCategory | 'all' = isCategory(rawType) ? rawType : 'all';
  const query = params.get('q') ?? '';
  const setType = (t: GuideCategory | 'all') => setParam('type', t === 'all' ? '' : t);
  const setQuery = (q: string) => setParam('q', q);
  const [branch, setBranch] = useState<Branch | ''>('');
  const [year, setYear] = useState<Year | 0>(0);
  const [level, setLevel] = useState<Level | ''>('');
  const listRef = useRef<HTMLElement>(null);

  // Only offer filters that actually narrow the list (e.g. hide "Level" while every guide is Beginner).
  const branchOptions = BRANCHES.filter(b => guides.some(g => g.branches.includes(b)));
  const showBranch = branchOptions.length > 0; // at least one guide is limited to certain branches
  const levelOptions = LEVELS.filter(l => guides.some(g => g.level === l));
  const yearOptions = YEARS.filter(([y]) => guides.some(g => g.years.includes(y)));
  const showYear = guides.some(g => g.years.length < yearOptions.length);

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
          <div className="gd-hero-grid">
          <div>
          <span className="is-eyebrow">📘 InfySkill Guides · Free for every student</span>
          <h1 className="is-h1"><em>Career roadmaps</em> &amp; exam patterns, <span className="is-o">step by step.</span></h1>
          <p className="is-lead">Know exactly what to learn: placement exam patterns, certification paths and career roadmaps, from scratch to job-ready, written by our trainers.</p>
          <form className="gd-search" role="search" onSubmit={e => { e.preventDefault(); showList(); }}>
            <span aria-hidden="true">🔍</span>
            <label className="is-sr" htmlFor="gd-q">Search guides</label>
            <input id="gd-q" type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Try TCS, AWS, Java…" autoComplete="off" />
            <button className="is-btn is-btn-blue is-btn-sm" type="submit">Search</button>
          </form>
          <div className="gd-pop">
            <span>Popular:</span>
            {popular.map(p => <Link key={p.slug} href={`/guides/${p.slug}`}>{p.label}</Link>)}
          </div>
          </div>
          {visual}
          </div>
          <div className="gd-cats">
            {categoryOrder.map(c => (
              <a
                key={c}
                href={categoryHref(c)}
                className={`gd-cat t-${c}`}
                onClick={e => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return; // let "open in new tab" work
                  e.preventDefault();
                  setType(c);
                  showList();
                }}
              >
                <i aria-hidden="true">{categories[c].icon}</i>
                <b>{categories[c].plural}</b>
                <small>{categories[c].text}</small>
                <span className="n">{counts[c] ? `${counts[c]} guide${counts[c] > 1 ? 's' : ''} →` : 'Coming soon'}</span>
              </a>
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
            {(showBranch || showYear || levelOptions.length > 1) && (
              <div className="gd-selects">
                {showBranch && (
                  <label><span className="is-sr">Branch</span>
                    <select value={branch} onChange={e => setBranch(e.target.value as Branch | '')}>
                      <option value="">Branch: All</option>
                      {branchOptions.map(b => <option key={b} value={b}>{b}</option>)}
                    </select>
                  </label>
                )}
                {showYear && (
                  <label><span className="is-sr">Year</span>
                    <select value={year} onChange={e => setYear(Number(e.target.value) as Year | 0)}>
                      <option value={0}>Year: All</option>
                      {yearOptions.map(([y, l]) => <option key={y} value={y}>{l}</option>)}
                    </select>
                  </label>
                )}
                {levelOptions.length > 1 && (
                  <label><span className="is-sr">Level</span>
                    <select value={level} onChange={e => setLevel(e.target.value as Level | '')}>
                      <option value="">Level: All</option>
                      {levelOptions.map(l => <option key={l} value={l}>{l}</option>)}
                    </select>
                  </label>
                )}
              </div>
            )}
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
