'use client';

import { useState } from 'react';
import { site } from '@/lib/site';

export default function ApplyForm({ roles }: { roles: string[] }) {
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const d = Object.fromEntries(new FormData(form).entries()) as Record<string, string>;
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
      } else {
        setResult({ ok: false, text: `${json.message || 'Something went wrong.'} You can also email your resume to ${site.email}.` });
      }
    } catch {
      setResult({ ok: false, text: `We could not reach the server. Please email your resume to ${site.email}.` });
    } finally {
      setSending(false);
    }
  }

  return (
    <form className="is-form" onSubmit={onSubmit}>
      <h2 style={{ fontSize: 24, fontWeight: 800, letterSpacing: '-0.02em' }}>Apply now</h2>
      <div className="row2">
        <label>Full name *<input name="name" required minLength={2} autoComplete="name" /></label>
        <label>Email *<input name="email" type="email" required autoComplete="email" /></label>
      </div>
      <div className="row2">
        <label>Phone *<input name="phone" type="tel" required autoComplete="tel" /></label>
        <label>
          Role *
          <select name="role" required defaultValue={roles[0]}>
            {roles.map(r => <option key={r}>{r}</option>)}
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
    </form>
  );
}
