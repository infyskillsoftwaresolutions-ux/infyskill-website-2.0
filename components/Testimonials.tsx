'use client';

import { useState } from 'react';
import Image from 'next/image';
import { recognitionLogos, testimonials, type Testimonial } from '@/lib/testimonials';

const initials = (name: string) =>
  name
    .replace(/\./g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(w => w[0].toUpperCase())
    .join('');

function Card({ t, i }: { t: Testimonial; i: number }) {
  const [open, setOpen] = useState(false);
  const long = t.quote.length > 220;
  return (
    <figure className={`ts-card tone-${i % 3}`}>
      <div className="ts-top">
        <span className="ts-stars" aria-label="Rated 5 out of 5">★★★★★</span>
        <span className="ts-prog">{t.programme}</span>
      </div>
      <blockquote className={long && !open ? 'clamp' : undefined}>“{t.quote}”</blockquote>
      {long && (
        <button type="button" className="ts-more" onClick={() => setOpen(o => !o)} aria-expanded={open}>
          {open ? 'Show less' : 'Read full review'}
        </button>
      )}
      <figcaption>
        <span className="ts-av" aria-hidden="true">{initials(t.name)}</span>
        <span>
          <b>{t.name}</b>
          <small>{t.detail}</small>
        </span>
        <a className="ts-orig" href={t.image} target="_blank" rel="noopener noreferrer" title="See the original testimonial">Original ↗</a>
      </figcaption>
    </figure>
  );
}

/** Real student testimonials. `limit` shows fewer cards (e.g. on the home page). */
export default function Testimonials({ limit }: { limit?: number }) {
  const list = limit ? testimonials.slice(0, limit) : testimonials;
  return (
    <div className="ts-grid">
      {list.map((t, i) => (
        <Card key={t.name} t={t} i={i} />
      ))}
    </div>
  );
}

export function RecognitionLogos() {
  return (
    <ul className="rl-grid">
      {recognitionLogos.map(r => (
        <li key={r.name}>
          <div className="rl-logo">
            <Image src={r.image} alt={r.name} fill sizes="160px" style={{ objectFit: 'contain' }} />
          </div>
          <b>{r.name}</b>
          <small>{r.note}</small>
        </li>
      ))}
    </ul>
  );
}
