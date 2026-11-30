'use client';

import { useId, useState } from 'react';
import type { Weight } from '@/lib/guides';

const LABEL: Record<Weight, string> = { high: 'High weight', medium: 'Medium', low: 'Low' };

export default function SyllabusTabs({ tabs }: { tabs: { name: string; topics: [string, Weight][] }[] }) {
  const [active, setActive] = useState(0);
  const id = useId();
  return (
    <div className="gd-syl">
      <div className="gd-tabs" role="tablist" aria-label="Syllabus sections">
        {tabs.map((t, i) => (
          <button
            key={t.name}
            type="button"
            role="tab"
            id={`${id}-t${i}`}
            aria-selected={active === i}
            aria-controls={`${id}-p${i}`}
            tabIndex={active === i ? 0 : -1}
            className={active === i ? 'on' : ''}
            onClick={() => setActive(i)}
            onKeyDown={e => {
              if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
              const next = (active + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length;
              setActive(next);
              document.getElementById(`${id}-t${next}`)?.focus();
            }}
          >
            {t.name}
          </button>
        ))}
      </div>
      {tabs.map((t, i) => (
        <div key={t.name} role="tabpanel" id={`${id}-p${i}`} aria-labelledby={`${id}-t${i}`} hidden={active !== i} className="gd-topics">
          {t.topics.map(([name, w]) => (
            <div key={name} className="gd-topic">
              {name}
              <span className={`w-${w}`}>{LABEL[w]}</span>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
