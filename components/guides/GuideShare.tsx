'use client';

import { useState } from 'react';
import { whatsappLink } from '@/lib/site';

export default function GuideShare({ title, url }: { title: string; url: string }) {
  const [copied, setCopied] = useState(false);

  async function share() {
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
      } catch {
        /* cancelled */
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard blocked */
    }
  }

  return (
    <div className="gd-share">
      <button type="button" onClick={() => window.print()} title="Print or save as PDF">🖨 Print</button>
      <button type="button" onClick={share} aria-live="polite">{copied ? '✓ Link copied' : '🔗 Share'}</button>
      <a href={whatsappLink(`${title}\n${url}`)} target="_blank" rel="noopener noreferrer">💬 WhatsApp</a>
    </div>
  );
}
