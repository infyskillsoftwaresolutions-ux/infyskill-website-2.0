'use client';

import { useEffect, useRef, useState } from 'react';
import WhatsAppHandoff, { handoffText, openWhatsApp, type Handoff } from './WhatsAppHandoff';

export default function ApplyForm({ roles, internships = [] }: { roles: string[]; internships?: string[] }) {
  const roleRef = useRef<HTMLSelectElement>(null);
  // 'Apply' buttons on the page pre-select their role here.
  useEffect(() => {
    const pick = (e: Event) => {
      const role = (e as CustomEvent<string>).detail;
      if (roleRef.current && [...roleRef.current.options].some(o => o.value === role)) roleRef.current.value = role;
    };
    window.addEventListener('apply-role', pick);
    return () => window.removeEventListener('apply-role', pick);
  }, []);
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);
  const [handoff, setHandoff] = useState<Handoff | null>(null);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const d = Object.fromEntries(new FormData(form).entries()) as Record<string, string>;
    // If email is not available, the same application goes to our WhatsApp with one tap.
    const toWhatsApp = () => {
      const title = `I would like to apply for: ${d.role}.`;
      const lines: [string, string][] = [
        ['Name', d.name], ['Phone', d.phone], ['Email', d.email], ['College / location', d.location],
        ['Resume / LinkedIn', d.resume], ['About me', d.message],
      ];
      const opened = openWhatsApp(handoffText(title, lines));
      setResult(null);
      setHandoff({ title, lines, opened });
    };
    setSending(true);
    setResult(null);
    try {
      const res = await fetch('/api/enquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: d.name,
          email: d.email,
          phone: d.phone,
          organisation: d.location,
          role: d.role,
          topic: 'Careers',
          website: d.website,
          message: `Application for: ${d.role}\nResume / LinkedIn: ${d.resume || '-'}\n\n${d.message || ''}`,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok) {
        form.reset();
        setResult({ ok: true, text: 'Thank you for applying. Our team will contact you if your profile matches.' });
      } else if (json.fallback || res.status >= 500) {
        toWhatsApp();
      } else {
        setResult({ ok: false, text: json.message || 'Something went wrong.' });
      }
    } catch {
      toWhatsApp();
    } finally {
      setSending(false);
    }
  }

  return (
    <form className="is-form" onSubmit={onSubmit}>
      <h2 style={{ fontSize: 24, fontWeight: 800, letterSpacing: '-0.02em' }}>Apply now</h2>
      {handoff && <WhatsAppHandoff handoff={handoff} onBack={() => setHandoff(null)} />}
      <div className="is-form-fields" hidden={!!handoff}>
      <div className="row2">
        <label>Full name *<input name="name" required minLength={2} autoComplete="name" /></label>
        <label>Email *<input name="email" type="email" required autoComplete="email" /></label>
      </div>
      <div className="row2">
        <label>Phone *<input name="phone" type="tel" required autoComplete="tel" /></label>
        <label>
          Role *
          <select name="role" required defaultValue={roles[0]} ref={roleRef}>
            <optgroup label="Jobs">
              {roles.map(r => <option key={r}>{r}</option>)}
            </optgroup>
            {internships.length > 0 && (
              <optgroup label="Internships">
                {internships.map(r => <option key={r}>{r}</option>)}
              </optgroup>
            )}
          </select>
        </label>
      </div>
      <div className="row2">
        <label>College / current location<input name="location" /></label>
        <label>Resume or LinkedIn link<input name="resume" type="url" placeholder="https://" /></label>
      </div>
      <label>
        Tell us about yourself *
        <textarea name="message" required minLength={5} placeholder="Your experience, skills and why you'd like to join." />
      </label>
      <label className="hp" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
      <button className="is-btn is-btn-blue" type="submit" disabled={sending}>{sending ? 'Sending…' : 'Submit application →'}</button>
      <div role="status" aria-live="polite">
        {result && <p className={`is-form-msg ${result.ok ? 'ok' : 'err'}`}>{result.text}</p>}
      </div>
      </div>
    </form>
  );
}
