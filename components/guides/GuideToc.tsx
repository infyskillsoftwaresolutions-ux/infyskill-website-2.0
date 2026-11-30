'use client';

import { useEffect, useState } from 'react';

/** "On this page" list that highlights the section being read. */
export default function GuideToc({ items }: { items: [string, string][] }) {
  const [active, setActive] = useState(items[0]?.[0]);

  useEffect(() => {
    let frame = 0;
    // The active section is the last one whose top has passed just below the sticky header.
    function update() {
      frame = 0;
      let current = items[0]?.[0];
      for (const [id] of items) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= 140) current = id;
      }
      setActive(current);
    }
    function onScroll() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [items]);

  return (
    <nav className="gd-toc" aria-label="On this page">
      <b>On this page</b>
      {items.map(([id, label]) => (
        <a key={id} href={`#${id}`} className={active === id ? 'on' : ''} aria-current={active === id ? 'location' : undefined}>
          {label}
        </a>
      ))}
    </nav>
  );
}
