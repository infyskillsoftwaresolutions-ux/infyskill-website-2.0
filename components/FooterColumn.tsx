'use client';

import { useState } from 'react';
import Link from 'next/link';

/** A footer link column. On phones it folds into a tap-to-open section. */
export default function FooterColumn({ title, links }: { title: string; links: [string, string][] }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={`ft-col${open ? ' open' : ''}`}>
      <h2>
        <button type="button" onClick={() => setOpen(o => !o)} aria-expanded={open}>
          {title}
          <span aria-hidden="true">+</span>
        </button>
      </h2>
      <ul>
        {links.map(([label, href]) => (
          <li key={href}>
            {href.startsWith('http') ? (
              <a href={href} target="_blank" rel="noopener noreferrer">{label} ↗</a>
            ) : (
              <Link href={href}>{label}</Link>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
