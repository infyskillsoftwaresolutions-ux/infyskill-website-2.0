'use client';

import { useState } from 'react';
import { site } from '@/lib/site';

type Certificate = { id: string; name: string; programme: string; designation: string; duration: string };
type State =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'found'; certificate: Certificate }
  | { status: 'missing' }
  | { status: 'error'; message: string };

export default function CertificateCheck() {
  const [id, setId] = useState('');
  const [state, setState] = useState<State>({ status: 'idle' });

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!id.trim() || state.status === 'loading') return;
    setState({ status: 'loading' });
    try {
      const res = await fetch('/api/verify-certificate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ certificateId: id }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok) setState({ status: 'found', certificate: json.certificate });
      else if (res.status === 404) setState({ status: 'missing' });
      else setState({ status: 'error', message: json.message || 'Something went wrong.' });
    } catch {
      setState({ status: 'error', message: 'We could not reach the server.' });
    }
  }

  return (
    <div className="is-verify">
      <form onSubmit={onSubmit}>
        <label className="is-sr" htmlFor="certificate-id">Certificate ID</label>
        <input id="certificate-id" value={id} onChange={e => setId(e.target.value)} placeholder="e.g. INSCCWRS0001" autoComplete="off" spellCheck={false} required />
        <button className="is-btn is-btn-blue" type="submit" disabled={state.status === 'loading'}>
          {state.status === 'loading' ? 'Checking…' : 'Verify →'}
        </button>
      </form>
      <div aria-live="polite">
        {state.status === 'found' && (
          <div className="is-vresult ok">
            <h3>✓ Certificate verified</h3>
            <p style={{ color: 'var(--is-muted)', marginTop: 4 }}>This ID matches a certificate issued by InfySkill.</p>
            <dl>
              <dt>Name</dt><dd>{state.certificate.name || '—'}</dd>
              <dt>Programme</dt><dd>{state.certificate.programme || '—'}</dd>
              <dt>Role</dt><dd>{state.certificate.designation || '—'}</dd>
              <dt>Dates</dt><dd>{state.certificate.duration || '—'}</dd>
              <dt>Certificate ID</dt><dd>{state.certificate.id}</dd>
            </dl>
          </div>
        )}
        {state.status === 'missing' && (
          <div className="is-vresult">
            <h3>We couldn&apos;t find this ID</h3>
            <p style={{ color: 'var(--is-muted)', marginTop: 6 }}>
              Check the ID and try again. If it still doesn&apos;t match, email <a className="is-link" href={`mailto:${site.email}`}>{site.email}</a> with a photo of the certificate.
            </p>
          </div>
        )}
        {state.status === 'error' && (
          <div className="is-vresult">
            <h3>Check unavailable</h3>
            <p style={{ color: 'var(--is-muted)', marginTop: 6 }}>{state.message} Please try again shortly.</p>
          </div>
        )}
      </div>
    </div>
  );
}
