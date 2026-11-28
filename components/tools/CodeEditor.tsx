'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { python } from '@codemirror/lang-python';
import { java } from '@codemirror/lang-java';
import { cpp } from '@codemirror/lang-cpp';
import { javascript } from '@codemirror/lang-javascript';
import { languages, type LanguageId } from '@/lib/languages';

type Result = { status: string; ok: boolean; stdout: string; stderr: string; compileOutput: string; message: string; time: string | null; memory: number | null };

const extensionFor = (id: LanguageId) => {
  switch (id) {
    case 'python':
      return python();
    case 'java':
      return java();
    case 'javascript':
      return javascript();
    default:
      return cpp();
  }
};

const storageKey = (id: LanguageId) => `infyskill-code-${id}`;

function load(id: LanguageId, fallback: string) {
  try {
    return localStorage.getItem(storageKey(id)) ?? fallback;
  } catch {
    return fallback;
  }
}

export default function CodeEditor() {
  const [lang, setLang] = useState<LanguageId>('python');
  const language = languages.find(l => l.id === lang)!;
  const [code, setCode] = useState(language.starter);
  const [stdin, setStdin] = useState('');
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState('');

  // Restore the student's last code for this language (saved only in their browser).
  useEffect(() => {
    const saved = load(lang, languages.find(l => l.id === lang)!.starter);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCode(saved);
  }, [lang]);

  useEffect(() => {
    const t = setTimeout(() => {
      try {
        localStorage.setItem(storageKey(lang), code);
      } catch {}
    }, 400);
    return () => clearTimeout(t);
  }, [code, lang]);

  const extensions = useMemo(() => [extensionFor(lang)], [lang]);

  const run = useCallback(async () => {
    if (running) return;
    setRunning(true);
    setError('');
    setResult(null);
    try {
      const res = await fetch('/api/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ language: lang, source: code, stdin }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) setError(json.message || 'Something went wrong.');
      else setResult(json);
    } catch {
      setError('We could not reach the server. Check your internet connection.');
    } finally {
      setRunning(false);
    }
  }, [code, lang, running, stdin]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        run();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [run]);

  const output = result ? [result.compileOutput, result.stdout, result.stderr, result.message].filter(Boolean).join('\n') : '';

  return (
    <div className="ce">
      <div className="ce-bar">
        <div className="ce-langs" role="tablist" aria-label="Programming language">
          {languages.map(l => (
            <button key={l.id} type="button" role="tab" aria-selected={l.id === lang} className={l.id === lang ? 'on' : ''} onClick={() => { setLang(l.id); setResult(null); setError(''); }}>
              {l.label}
            </button>
          ))}
        </div>
        <div className="ce-actions">
          <button type="button" className="ce-ghost" onClick={() => { setCode(language.starter); setResult(null); }} title="Reset to the example code">
            Reset
          </button>
          <button type="button" className="is-btn is-btn-blue is-btn-sm" onClick={run} disabled={running}>
            {running ? 'Running…' : '▶ Run code'}
          </button>
        </div>
      </div>

      <div className="ce-grid">
        <div className="ce-editor">
          <div className="ce-file">{language.file}</div>
          <CodeMirror value={code} height="460px" extensions={extensions} onChange={setCode} basicSetup={{ lineNumbers: true, foldGutter: false, autocompletion: true }} aria-label="Code editor" />
        </div>
        <div className="ce-side">
          <label className="ce-panel">
            <span className="ce-label">Input (stdin)</span>
            <textarea value={stdin} onChange={e => setStdin(e.target.value)} placeholder="Type input your program reads, one value per line" spellCheck={false} />
          </label>
          <div className="ce-panel ce-out" aria-live="polite">
            <span className="ce-label">
              Output
              {result && (
                <em className={result.ok ? 'ok' : 'bad'}>
                  {result.status}
                  {result.time ? ` · ${result.time}s` : ''}
                </em>
              )}
            </span>
            <pre>{running ? 'Running your code…' : error || output || 'Click “Run code” (or press Ctrl + Enter) to see the output here.'}</pre>
          </div>
        </div>
      </div>
      <p className="ce-note">Your code is saved in this browser only. Programs can run for up to 5 seconds.</p>
    </div>
  );
}
