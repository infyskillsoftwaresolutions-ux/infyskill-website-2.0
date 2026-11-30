'use client';

import { useMemo, useState, useSyncExternalStore } from 'react';
import { taskId, type Phase, type Resource } from '@/lib/guides';

// Ticked steps are saved in this browser only (no login): key "guide-progress:<slug>", value "0-1,0-2".
const listeners = new Set<() => void>();
function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener('storage', cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener('storage', cb);
  };
}
function read(key: string) {
  try {
    return localStorage.getItem(key) ?? '';
  } catch {
    return '';
  }
}
function write(key: string, value: string) {
  try {
    if (value) localStorage.setItem(key, value);
    else localStorage.removeItem(key);
  } catch {
    /* storage blocked: progress just isn't saved */
  }
  listeners.forEach(l => l());
}

const KIND_ICON: Record<Resource['kind'], string> = { video: '📺', docs: '📄', practice: '💻', tool: '🧰', quiz: '⚡' };

function ResourceLink({ r }: { r: Resource }) {
  const external = /^https?:/.test(r.href);
  return (
    <a href={r.href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
      <span aria-hidden="true">{KIND_ICON[r.kind]}</span> {r.label}
      {external && <span className="is-sr"> (opens in a new tab)</span>}
    </a>
  );
}

export default function RoadmapTimeline({ slug, phases }: { slug: string; phases: Phase[] }) {
  const key = `guide-progress:${slug}`;
  const raw = useSyncExternalStore(subscribe, () => read(key), () => '');
  const done = useMemo(() => new Set(raw.split(',').filter(Boolean)), [raw]);
  const [toggled, setToggled] = useState<Record<number, boolean>>({});

  const total = phases.reduce((n, p) => n + p.tasks.length, 0);
  const count = phases.reduce((n, p, pi) => n + p.tasks.filter((_, ti) => done.has(taskId(pi, ti))).length, 0);
  const phaseDone = (pi: number) => phases[pi].tasks.every((_, ti) => done.has(taskId(pi, ti)));
  const current = phases.findIndex((_, pi) => !phaseDone(pi));
  const pct = total ? Math.round((count / total) * 100) : 0;

  function toggle(id: string) {
    const next = new Set(done);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    write(key, [...next].join(','));
  }

  return (
    <div className="gd-road">
      <div className="gd-prog">
        <b>Your progress</b>
        <div className="gd-bar" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Roadmap progress">
          <i style={{ width: `${pct}%` }} />
        </div>
        <b className="n">{count} / {total} steps</b>
        {count > 0 ? (
          <button type="button" onClick={() => write(key, '')}>Reset</button>
        ) : (
          <small>Tick steps as you finish them. Saved on this device.</small>
        )}
      </div>

      <ol className="gd-tl" style={{ ['--gd-fill' as string]: `${pct}%` }}>
        {phases.map((p, pi) => {
          const isDone = phaseDone(pi);
          const isNow = pi === current;
          const open = toggled[pi] ?? (isNow || (current === -1 && pi === 0));
          const bodyId = `phase-${pi}`;
          return (
            <li key={p.title} className={`gd-ph${isDone ? ' done' : ''}${isNow ? ' now' : ''}${open ? ' open' : ''}`}>
              <span className="gd-dot" aria-hidden="true">{isDone ? '✓' : pi + 1}</span>
              <button type="button" className="gd-phh" aria-expanded={open} aria-controls={bodyId} onClick={() => setToggled(t => ({ ...t, [pi]: !open }))}>
                <h3>Phase {pi + 1} · {p.title}</h3>
                <span className="gd-when">{p.when}{isNow && count > 0 ? ' · You are here' : ''}</span>
                <span className="gd-chev" aria-hidden="true">▾</span>
              </button>
              <div id={bodyId} className="gd-phb" hidden={!open}>
                <p>{p.summary}</p>
                <ul className="gd-tasks">
                  {p.tasks.map((t, ti) => {
                    const id = taskId(pi, ti);
                    const checked = done.has(id);
                    return (
                      <li key={t}>
                        <label className={checked ? 'dn' : ''}>
                          <input type="checkbox" checked={checked} onChange={() => toggle(id)} />
                          <span>{t}</span>
                        </label>
                      </li>
                    );
                  })}
                </ul>
                {p.resources?.length ? (
                  <div className="gd-res">{p.resources.map(r => <ResourceLink key={r.href} r={r} />)}</div>
                ) : null}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
