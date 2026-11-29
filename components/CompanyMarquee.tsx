'use client';

import { useState } from 'react';
import Image from 'next/image';
import { companies } from '@/lib/site';

/** Company logos that scroll continuously. The repeated copy is hidden from screen readers (aria-hidden), so its alt text is never read twice.
 * Pauses on hover, has a pause button, and stays still for reduced motion. */
export default function CompanyMarquee() {
  const [paused, setPaused] = useState(false);
  const list = (hidden: boolean) => (
    <ul className="is-marquee-list" aria-hidden={hidden || undefined}>
      {companies.map(([name, file]) => (
        <li key={name}>
          <Image src={`/images/${file}`} alt={name} width={130} height={44} />
        </li>
      ))}
    </ul>
  );
  return (
    <div className={`is-marquee${paused ? ' paused' : ''}`}>
      <div className="is-marquee-view">
        <div className="is-marquee-track">
          {list(false)}
          {list(true)}
        </div>
      </div>
      <button type="button" className="is-marquee-btn" onClick={() => setPaused(p => !p)} aria-pressed={paused} aria-label={paused ? 'Play logo animation' : 'Pause logo animation'}>
        {paused ? (
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor" /></svg>
        ) : (
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z" fill="currentColor" /></svg>
        )}
      </button>
    </div>
  );
}
