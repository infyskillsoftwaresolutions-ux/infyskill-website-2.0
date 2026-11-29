'use client';

/** "Apply" button that scrolls to the form and pre-selects this role. */
export default function ApplyLink({ role, label = 'Apply →' }: { role: string; label?: string }) {
  return (
    <a
      className="is-btn is-btn-line is-btn-sm"
      href="#apply"
      onClick={() => window.dispatchEvent(new CustomEvent('apply-role', { detail: role }))}
      aria-label={`Apply for ${role}`}
    >
      {label}
    </a>
  );
}
