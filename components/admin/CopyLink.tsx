'use client';

import { useState } from 'react';

export default function CopyLink({ url, small = true }: { url: string; small?: boolean }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt('Copy this link:', url);
    }
  }
  return <button type="button" className={`btn${small ? ' sm' : ''}`} onClick={copy} aria-live="polite">{copied ? '✓ Copied' : 'Copy link'}</button>;
}
