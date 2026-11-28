'use client';

import { useState } from 'react';
import { site, whatsappLink } from '@/lib/site';

export const enquiryTopics = [
  "Free counselling call",
  "Careers",
  'College partnership',
  'CRT',
  'FDP',
  'Workshop',
  'InfyTrak',
  'InfyQuiz',
  'Course enquiry',
  'Project guidance',
  'Internships',
  'Certificate verification',
  'Other',
];

type Status = { type: 'ok' | 'err'; text: string; fallback?: boolean } | null;

export default function EnquiryForm({ defaultTopic }: { defaultTopic?: string }) {
  // Student-facing topics default the "I am a" field to Student.
  const studentTopics = ['Free counselling call', 'Course enquiry', 'Project guidance', 'Internships', 'Certificate verification'];
  const placeholders: Record<string, string> = {
    Internships: 'The role you want, your year and branch, skills and when you can start…',
    'Project guidance': 'Your project idea, department, team size and submission date…',
    'Free counselling call': 'Your year, branch and what you want to learn or achieve…',
    'Course enquiry': 'Which course, your year and branch, preferred language (English / Telugu)…',
    'Certificate verification': 'Certificate ID and the name printed on it…',
  };
  const initialTopic = defaultTopic && enquiryTopics.includes(defaultTopic) ? defaultTopic : enquiryTopics[0];
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState<Status>(null);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    setSending(true);
    setStatus(null);
    try {
      const res = await fetch('/api/enquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok) {
        form.reset();
        setStatus({ type: 'ok', text: json.message || 'Thank you. We will be in touch soon.' });
      } else {
        setStatus({ type: 'err', text: json.message || 'Something went wrong.', fallback: Boolean(json.fallback) });
      }
    } catch {
      setStatus({ type: 'err', text: 'We could not reach the server. Please email or WhatsApp us.', fallback: true });
    } finally {
      setSending(false);
    }
  }

  return (
    <form className="is-form" onSubmit={onSubmit} noValidate={false}>
      <h2 style={{ fontSize: 24, fontWeight: 800, letterSpacing: '-0.02em' }}>Tell us how we can help</h2>
      <div className="row2">
        <label>
          Full name *
          <input name="name" autoComplete="name" required minLength={2} />
        </label>
        <label>
          Email *
          <input name="email" type="email" autoComplete="email" required />
        </label>
      </div>
      <div className="row2">
        <label>
          Phone
          <input name="phone" type="tel" autoComplete="tel" />
        </label>
        <label>
          I am a
          <select name="role" defaultValue={studentTopics.includes(initialTopic) ? 'Student' : 'College / faculty'}>
            <option>College / faculty</option>
            <option>Placement officer</option>
            <option>Student</option>
            <option>Parent</option>
            <option>Company</option>
            <option>Other</option>
          </select>
        </label>
      </div>
      <div className="row2">
        <label>
          College or organisation
          <input name="organisation" autoComplete="organization" />
        </label>
        <label>
          Topic
          <select name="topic" defaultValue={initialTopic}>
            {enquiryTopics.map(t => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
      </div>
      <label>
        Message *
        <textarea name="message" required minLength={5} placeholder={placeholders[initialTopic] ?? 'Student numbers, preferred dates, what you would like to see…'} />
      </label>
      <label className="hp" aria-hidden="true">
        Website
        <input name="website" tabIndex={-1} autoComplete="off" />
      </label>
      <button className="is-btn is-btn-blue" type="submit" disabled={sending}>
        {sending ? 'Sending…' : 'Send enquiry →'}
      </button>
      <div role="status" aria-live="polite">
        {status && (
          <p className={`is-form-msg ${status.type}`}>
            {status.text}
            {status.fallback && (
              <>
                {' '}
                <a href={`mailto:${site.email}`} style={{ textDecoration: 'underline' }}>{site.email}</a> ·{' '}
                <a href={whatsappLink('Hello InfySkill Team, I have an enquiry.')} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'underline' }}>
                  WhatsApp
                </a>
              </>
            )}
          </p>
        )}
      </div>
      <p className="is-note" style={{ marginTop: 0 }}>We use these details only to reply to you.</p>
    </form>
  );
}
