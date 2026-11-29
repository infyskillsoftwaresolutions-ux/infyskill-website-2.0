'use client';

import { site, whatsappLink } from '@/lib/site';

export type Handoff = { title: string; lines: [string, string][]; opened: boolean };

/** Builds the WhatsApp / email text from the form's labelled values (empty values are skipped). */
export function handoffText(title: string, lines: [string, string][]) {
  const body = lines
    .filter(([, v]) => v && v.trim())
    .map(([k, v]) => `${k}: ${v.trim()}`)
    .join('\n');
  return `Hello InfySkill Team,\n${title}\n\n${body}`.slice(0, 1800);
}

/**
 * Opens WhatsApp with the details already typed in. Called right after the student presses Submit,
 * so browsers treat it as their own click. Returns false if the browser blocked the new tab.
 */
export function openWhatsApp(text: string) {
  try {
    const w = window.open(whatsappLink(text), '_blank');
    if (!w) return false;
    w.opener = null; // the new tab cannot control this page
    return true;
  } catch {
    return false;
  }
}

/** Shown when the website could not send by email: one tap sends the same details on WhatsApp. */
export default function WhatsAppHandoff({ handoff, onBack }: { handoff: Handoff; onBack?: () => void }) {
  const text = handoffText(handoff.title, handoff.lines);
  const subject = handoff.title.replace(/\.$/, '');
  return (
    <div className="wa-handoff" role="status" aria-live="polite">
      <div className="wa-handoff-top">
        <span className="wa-handoff-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .1-3.2-.7-2.7-1.1-4.4-3.8-4.5-4-.1-.2-1.1-1.4-1.1-2.7s.7-1.9.9-2.2c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.3.5-.4.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.2.1.7-.1 1.2z" /></svg>
        </span>
        <div>
          <b>{handoff.opened ? 'WhatsApp is open with your details' : 'Almost done — send your details on WhatsApp'}</b>
          <p>
            {handoff.opened
              ? 'Just press Send in WhatsApp and our team will reply soon. If it did not open, tap the button below.'
              : 'Tap the button below. Your details are already typed in; just press Send.'}
          </p>
        </div>
      </div>
      <pre className="wa-handoff-preview">{text}</pre>
      <a className="wa-handoff-btn" href={whatsappLink(text)} target="_blank" rel="noopener noreferrer">
        Send on WhatsApp →
      </a>
      <p className="wa-handoff-alt">
        Prefer email?{' '}
        <a href={`mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`}>Send the same details to {site.email}</a>
        {onBack && (
          <>
            {' · '}
            <button type="button" onClick={onBack}>Edit details</button>
          </>
        )}
      </p>
    </div>
  );
}
