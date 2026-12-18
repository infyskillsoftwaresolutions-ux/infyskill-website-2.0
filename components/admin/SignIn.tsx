'use client';

import { useEffect, useRef, useState } from 'react';
import LogoImage from '@/components/LogoImage';

type Step = 'password' | 'code' | 'setup';
type Setup = { qr: string; key: string; email: string };

async function post(url: string, body: unknown) {
  const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const json = await res.json().catch(() => ({}));
  return { ok: res.ok, json };
}

export default function SignIn() {
  const [step, setStep] = useState<Step>('password');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [visible, setVisible] = useState(false);
  const [code, setCode] = useState('');
  const [setup, setSetup] = useState<Setup | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const codeRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (step !== 'password') codeRef.current?.focus();
  }, [step, setup]);

  async function submitPassword(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const { ok, json } = await post('/api/admin/login', { email, password });
      if (!ok) return setError(json.message || 'Could not sign in.');
      setPassword('');
      setVisible(false);
      if (json.next === 'ok') return window.location.assign('/admin');
      if (json.next === 'setup') {
        const res = await fetch('/api/admin/code');
        const data = await res.json();
        if (!res.ok || !data.setup) return setError(data.message || 'Could not start the app setup. Please sign in again.');
        setSetup(data);
        setStep('setup');
      } else setStep('code');
    } catch {
      setError('We could not reach the server.');
    } finally {
      setBusy(false);
    }
  }

  async function submitCode(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const { ok, json } = await post('/api/admin/code', { code });
      if (ok) {
        window.location.assign('/admin');
        return;
      }
      setCode('');
      setError(json.message || 'That code isn’t right.');
      if (json.restart) {
        setStep('password');
        setSetup(null);
      }
    } catch {
      setError('We could not reach the server.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="login">
      <div className="login-card">
        <div className="adm-logo"><LogoImage height={50} /><small>Admin</small></div>

        {step === 'password' && (
          <form onSubmit={submitPassword}>
            <h1>Sign in</h1>
            <p className="sub">For InfySkill staff only.</p>
            <label className="lb" htmlFor="em">Email</label>
            <input id="em" className="in" type="email" autoComplete="username" value={email} onChange={e => setEmail(e.target.value)} required autoFocus />
            <label className="lb" htmlFor="pw">Password</label>
            <div className="pw-box">
              <input id="pw" className="in" type={visible ? 'text' : 'password'} autoComplete="current-password" autoCapitalize="none" autoCorrect="off" spellCheck={false} value={password} onChange={e => setPassword(e.target.value)} required />
              <button type="button" aria-label={visible ? 'Hide password' : 'Show password'} title={visible ? 'Hide password' : 'Show password'} onClick={() => setVisible(v => !v)}>
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
                  <circle cx="12" cy="12" r="3" />
                  {visible && <path d="M4 4l16 16" />}
                </svg>
              </button>
            </div>
            {error && <div className="alert bad" role="alert">{error}</div>}
            <button className="btn p" disabled={busy}>{busy ? 'Checking…' : 'Continue'}</button>
          </form>
        )}

        {step === 'setup' && setup && (
          <form onSubmit={submitCode}>
            <h1>Set up your sign-in app</h1>
            <p className="sub">One time only. Open Google Authenticator or Microsoft Authenticator on your phone, tap <b>+</b> and scan this code.</p>
            <div className="qr" dangerouslySetInnerHTML={{ __html: setup.qr }} aria-label="QR code for the authenticator app" />
            <p className="hint" style={{ textAlign: 'center' }}>Can’t scan? Choose “Enter a setup key” and type:</p>
            <p className="key">{setup.key}</p>
            <label className="lb" htmlFor="cd">Then enter the 6-digit code the app shows</label>
            <input id="cd" ref={codeRef} className="in code-in" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={e => setCode(e.target.value.replace(/\D/g, ''))} required />
            {error && <div className="alert bad" role="alert">{error}</div>}
            <button className="btn p" disabled={busy || code.length !== 6}>{busy ? 'Checking…' : 'Finish setup'}</button>
          </form>
        )}

        {step === 'code' && (
          <form onSubmit={submitCode}>
            <h1>Enter your code</h1>
            <p className="sub">Open your authenticator app and type the 6-digit code for InfySkill Admin.</p>
            <label className="lb" htmlFor="cd2">6-digit code</label>
            <input id="cd2" ref={codeRef} className="in code-in" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={e => setCode(e.target.value.replace(/\D/g, ''))} required />
            {error && <div className="alert bad" role="alert">{error}</div>}
            <button className="btn p" disabled={busy || code.length !== 6}>{busy ? 'Checking…' : 'Sign in'}</button>
          </form>
        )}

        <p className="login-foot">Lost your phone or password? Ask the person who manages the server.</p>
      </div>
    </main>
  );
}
