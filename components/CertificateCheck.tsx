'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Playfair_Display } from 'next/font/google';
import { recognitions, site } from '@/lib/site';
import { formatDuration, nameCase, titleCase } from '@/lib/certificate-format';

const serif = Playfair_Display({ subsets: ['latin'], weight: ['700'], display: 'swap' });

type Certificate = { id: string; name: string; programme: string; designation: string; duration: string; link?: string };
type State =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'found'; certificate: Certificate; checkedAt: Date }
  | { status: 'missing'; id: string }
  | { status: 'revoked'; id: string }
  | { status: 'error'; message: string };

const RECOGNITION_ICONS: Record<string, string> = { ISO: '🏅', DPIIT: '🚀', MCA: '🏛️', MSME: '🏭' };

/** Puts the checked ID in the address bar (?id=…) so the result can be shared as a link. */
function setUrlId(id: string) {
  const url = new URL(window.location.href);
  if (id) url.searchParams.set('id', id);
  else url.searchParams.delete('id');
  window.history.replaceState(window.history.state, '', url);
}

export default function CertificateCheck() {
  const [id, setId] = useState('');
  const [state, setState] = useState<State>({ status: 'idle' });
  const [copied, setCopied] = useState<'' | 'id' | 'link'>('');
  const resultRef = useRef<HTMLDivElement>(null);

  async function check(raw: string) {
    const value = raw.trim();
    if (!value) return;
    setState({ status: 'loading' });
    try {
      const res = await fetch('/api/verify-certificate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ certificateId: value }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok) {
        setState({ status: 'found', certificate: json.certificate, checkedAt: new Date() });
        setUrlId(json.certificate.id);
      } else if (res.status === 410) {
        setState({ status: 'revoked', id: String(json.id || value).toUpperCase() });
        setUrlId('');
      } else if (res.status === 404) {
        setState({ status: 'missing', id: value.toUpperCase() });
        setUrlId('');
      } else setState({ status: 'error', message: json.message || 'Something went wrong.' });
    } catch {
      setState({ status: 'error', message: 'We could not reach the server.' });
    }
    requestAnimationFrame(() => resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }));
  }

  // A shared link (/verify-certificate?id=XYZ) checks the certificate straight away.
  useEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search).get('id')?.trim();
    if (!fromUrl) return;
    const timer = setTimeout(() => {
      setId(fromUrl);
      check(fromUrl);
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  async function copy(text: string, what: 'id' | 'link') {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(what);
      setTimeout(() => setCopied(''), 2000);
    } catch {
      /* clipboard blocked */
    }
  }

  return (
    <div className="is-verify">
      <form
        onSubmit={e => {
          e.preventDefault();
          if (state.status !== 'loading') check(id);
        }}
      >
        <label className="is-sr" htmlFor="certificate-id">Certificate ID</label>
        <input id="certificate-id" value={id} onChange={e => setId(e.target.value)} placeholder="e.g. INSCCWRS0001" autoComplete="off" spellCheck={false} required />
        <button className="is-btn is-btn-blue" type="submit" disabled={state.status === 'loading'}>
          {state.status === 'loading' ? 'Checking…' : 'Verify →'}
        </button>
      </form>

      <div aria-live="polite" ref={resultRef}>
        {state.status === 'found' && <Verified certificate={state.certificate} checkedAt={state.checkedAt} copied={copied} onCopy={copy} />}

        {state.status === 'missing' && (
          <div className="vc-miss">
            <span className="vc-miss-ic" aria-hidden="true">?</span>
            <div>
              <h3>We couldn&apos;t find “{state.id}”</h3>
              <ul>
                <li>Check every character: the letter <b>O</b> and the number <b>0</b> look alike.</li>
                <li>Leave out spaces and dashes that are not on the certificate.</li>
                <li>
                  Still not found? Email <a className="is-link" href={`mailto:${site.email}?subject=${encodeURIComponent(`Certificate check: ${state.id}`)}`}>{site.email}</a> with a photo of the certificate.
                </li>
              </ul>
            </div>
          </div>
        )}

        {state.status === 'revoked' && (
          <div className="vc-miss">
            <span className="vc-miss-ic" aria-hidden="true">!</span>
            <div>
              <h3>Certificate {state.id} has been revoked</h3>
              <p>
                It was issued by {site.legalName} but is no longer valid. For details, email{' '}
                <a className="is-link" href={`mailto:${site.email}?subject=${encodeURIComponent(`Revoked certificate: ${state.id}`)}`}>{site.email}</a>.
              </p>
            </div>
          </div>
        )}

        {state.status === 'error' && (
          <div className="vc-miss">
            <span className="vc-miss-ic" aria-hidden="true">!</span>
            <div>
              <h3>Check unavailable</h3>
              <p>{state.message} Please try again shortly.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function Verified({ certificate: c, checkedAt, copied, onCopy }: { certificate: Certificate; checkedAt: Date; copied: '' | 'id' | 'link'; onCopy: (text: string, what: 'id' | 'link') => void }) {
  const name = nameCase(c.name) || '—';
  const programme = titleCase(c.programme);
  const role = titleCase(c.designation);
  const dates = formatDuration(c.duration);
  const when = checkedAt.toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' });
  const shareUrl = `${site.url}/verify-certificate?id=${encodeURIComponent(c.id)}`;

  const rows: [string, string, React.ReactNode][] = [
    ['👤', 'Name', name],
    ['🎓', 'Programme', programme || '—'],
    ['🏷️', 'Role', role || '—'],
    ['📅', 'Dates', dates.text ? <>{dates.text}{dates.length && <span className="vc-len"> · {dates.length}</span>}</> : '—'],
  ];

  return (
    <article className="vc" aria-label={`Verified certificate for ${name}`}>
      <header className="vc-band">
        <span className="vc-ok" aria-hidden="true">✓</span>
        <div>
          <h3>Certificate verified</h3>
          <p>Genuine certificate issued by {site.legalName}</p>
        </div>
        <p className="vc-when">Checked<b>{when}</b></p>
      </header>

      <div className="vc-body">
        <div className="vc-cert" aria-hidden="true">
          <Image src="/images/infyskill-logo.png" alt="" width={131} height={36} />
          <span className="vc-kind">Official certificate record</span>
          <span className="vc-small">This is to certify that</span>
          <span className={`vc-name ${serif.className}`}>{name}</span>
          <span className="vc-rule" />
          <span className="vc-line">
            has been awarded this certificate{programme && <> for <b>{programme}</b></>}
            {role && <> as <b>{role}</b></>}
          </span>
          {dates.text && <span className="vc-line muted">{dates.text}{dates.length && ` · ${dates.length}`}</span>}
          <span className="vc-foot">
            <span>Certificate ID<b>{c.id}</b></span>
            <span>Issued by<b>{site.legalName}</b></span>
          </span>
          <span className="vc-seal"><span>✓</span>Verified<br />genuine</span>
        </div>

        <div className="vc-side">
          <dl className="vc-dl">
            {rows.map(([icon, label, value]) => (
              <div key={label}>
                <i aria-hidden="true">{icon}</i>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
            <div>
              <i aria-hidden="true">🆔</i>
              <dt>Certificate ID</dt>
              <dd>{c.id}</dd>
              <button type="button" className="vc-copy" onClick={() => onCopy(c.id, 'id')}>{copied === 'id' ? 'Copied ✓' : 'Copy'}</button>
            </div>
          </dl>
          <div className="vc-acts">
            <button type="button" className="primary" onClick={() => onCopy(shareUrl, 'link')}>
              {copied === 'link' ? '✓ Link copied' : '🔗 Copy verification link'}
            </button>
            {c.link && (
              <a href={c.link} target="_blank" rel="noopener noreferrer">📄 View original certificate<span className="is-sr"> (opens in a new tab)</span></a>
            )}
            <button type="button" onClick={() => window.print()}>🖨 Print / save as PDF</button>
          </div>
          <p className="vc-share-note">Share the link with an employer or college. It opens this verified result directly.</p>
        </div>
      </div>

      <footer className="vc-trust">
        {recognitions
          .filter(([n]) => n in RECOGNITION_ICONS)
          .map(([n, note]) => (
            <span key={n}><i aria-hidden="true">{RECOGNITION_ICONS[n]}</i>{n === 'DPIIT' ? 'DPIIT · Startup India' : `${n} ${note.toLowerCase()}`}</span>
          ))}
      </footer>

      <div className="vc-next">
        <div>
          <b>Keep learning with InfySkill</b>
          <p>15 live courses every month, in English and Telugu.</p>
        </div>
        <Link className="is-btn is-btn-blue is-btn-sm" href="/academy">Explore courses →</Link>
      </div>
    </article>
  );
}
