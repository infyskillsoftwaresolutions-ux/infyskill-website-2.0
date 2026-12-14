'use client';

import { useState } from 'react';

type Summary = { inSheet: number; alreadyHere: number; toAdd: number; problems: { id: string; problem: string }[]; added?: number };

/** Copies new rows from the Google Sheet. Shown as a banner while staff are still moving over. */
export default function ImportSheet({ empty }: { empty: boolean }) {
  const [busy, setBusy] = useState(false);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [error, setError] = useState('');

  async function run(save: boolean) {
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/admin/certificates/import-sheet', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ save }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) return setError(json.message || 'Import failed.');
      setSummary(json);
      if (save) setTimeout(() => window.location.reload(), 900);
    } catch {
      setError('We could not reach the server.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="note-warn" role="status">
      <span>
        {summary?.added !== undefined
          ? `✅ Added ${summary.added} certificates from the Google Sheet.`
          : summary
            ? summary.toAdd
              ? `The sheet has ${summary.inSheet} certificates; ${summary.toAdd} are new and will be added (${summary.alreadyHere} are already here${summary.problems.length ? `, ${summary.problems.length} can’t be added` : ''}).`
              : `Everything in the sheet is already here (${summary.inSheet} certificates).`
            : empty
              ? '📥 Start by copying your certificates from the Google Sheet. The sheet itself is not changed.'
              : '📥 Still adding rows in the Google Sheet? Copy the new ones here. Existing certificates are left as they are.'}
        {error && <b style={{ color: '#b91c1c' }}> {error}</b>}
        {summary && summary.problems.length > 0 && summary.added === undefined && (
          <span style={{ display: 'block', fontWeight: 500, marginTop: 4 }}>
            Can’t add: {summary.problems.slice(0, 5).map(p => `${p.id || '(no ID)'} – ${p.problem}`).join('; ')}
          </span>
        )}
      </span>
      {summary?.added === undefined && (
        summary && summary.toAdd ? (
          <button className="btn p sm" disabled={busy} onClick={() => run(true)}>{busy ? 'Adding…' : `Add ${summary.toAdd} certificates`}</button>
        ) : !summary ? (
          <button className="btn sm" disabled={busy} onClick={() => run(false)}>{busy ? 'Reading the sheet…' : 'Check the Google Sheet'}</button>
        ) : null
      )}
    </div>
  );
}
