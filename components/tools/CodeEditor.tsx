'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { EditorView } from '@codemirror/view';
import { python } from '@codemirror/lang-python';
import { java } from '@codemirror/lang-java';
import { cpp } from '@codemirror/lang-cpp';
import { javascript } from '@codemirror/lang-javascript';
import { oneDark } from '@codemirror/theme-one-dark';
import { examples, languages, type LanguageId } from '@/lib/languages';

type Result = { status: string; ok: boolean; stdout: string; stderr: string; compileOutput: string; message: string; time: string | null; memory: number | null };
type Pane = 'code' | 'input' | 'output';

const langExtension = (id: LanguageId) => (id === 'python' ? python() : id === 'java' ? java() : id === 'javascript' ? javascript() : cpp());
const storageKey = (id: LanguageId) => `infyskill-code-${id}`;
const PREFS = 'infyskill-code-prefs';

const badge: Record<LanguageId, string> = { python: 'Py', java: 'Jv', c: 'C', cpp: 'C++', javascript: 'JS' };

export default function CodeEditor() {
  const [lang, setLang] = useState<LanguageId>('python');
  const language = languages.find(l => l.id === lang)!;
  const [code, setCode] = useState(language.starter);
  const [stdin, setStdin] = useState('');
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState('');
  const [dark, setDark] = useState(true);
  const [fontSize, setFontSize] = useState(15);
  const [full, setFull] = useState(false);
  const [pane, setPane] = useState<Pane>('code');
  const [copied, setCopied] = useState(false);
  const [menu, setMenu] = useState<'lang' | 'examples' | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  // Restore preferences and the last code for this language (stored only in this browser).
  useEffect(() => {
    try {
      const p = JSON.parse(localStorage.getItem(PREFS) || '{}');
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (typeof p.dark === 'boolean') setDark(p.dark);
      if (typeof p.fontSize === 'number') setFontSize(p.fontSize);
      if (p.lang && languages.some(l => l.id === p.lang)) setLang(p.lang);
    } catch {}
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(PREFS, JSON.stringify({ dark, fontSize, lang }));
    } catch {}
  }, [dark, fontSize, lang]);

  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(storageKey(lang));
    } catch {}
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCode(saved ?? languages.find(l => l.id === lang)!.starter);
  }, [lang]);

  useEffect(() => {
    const t = setTimeout(() => {
      try {
        localStorage.setItem(storageKey(lang), code);
      } catch {}
    }, 400);
    return () => clearTimeout(t);
  }, [code, lang]);

  // Close menus on outside click; lock page scroll in full-screen mode.
  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      if (!(e.target as HTMLElement).closest('.ide-menu-wrap')) setMenu(null);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, []);
  useEffect(() => {
    document.documentElement.style.overflow = full ? 'hidden' : '';
    return () => {
      document.documentElement.style.overflow = '';
    };
  }, [full]);

  const extensions = useMemo(() => [langExtension(lang), EditorView.lineWrapping, EditorView.theme({ '&': { fontSize: `${fontSize}px` } })], [lang, fontSize]);

  const run = useCallback(async () => {
    if (running) return;
    setRunning(true);
    setError('');
    setResult(null);
    setPane('output');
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
      // On phones, bring the output into view.
      if (window.innerWidth < 900 && !full) rootRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [code, lang, running, stdin, full]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        run();
      }
      if (e.key === 'Escape') setFull(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [run]);

  function chooseLanguage(id: LanguageId) {
    setLang(id);
    setResult(null);
    setError('');
    setMenu(null);
    setPane('code');
  }

  function loadExample(i: number) {
    const ex = examples[lang][i];
    setCode(ex.code);
    setStdin(ex.stdin ?? '');
    setResult(null);
    setError('');
    setMenu(null);
    setPane('code');
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {}
  }

  function download() {
    const url = URL.createObjectURL(new Blob([code], { type: 'text/plain' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = language.file;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const output = result ? [result.compileOutput, result.stdout, result.stderr, result.message].filter(Boolean).join('\n') : '';
  const statusText = running ? 'Running…' : error ? 'Error' : result ? result.status : 'Ready';
  const statusTone = running ? 'run' : error || (result && !result.ok) ? 'bad' : result ? 'ok' : 'idle';

  return (
    <div ref={rootRef} className={`ide${dark ? ' dark' : ''}${full ? ' full' : ''}`} data-pane={pane}>
      {/* Toolbar */}
      <div className="ide-bar">
        <div className="ide-left">
          <div className="ide-menu-wrap">
            <button type="button" className="ide-lang" aria-haspopup="listbox" aria-expanded={menu === 'lang'} onClick={() => setMenu(menu === 'lang' ? null : 'lang')}>
              <i className={`ide-badge b-${lang}`}>{badge[lang]}</i>
              {language.label}
              <span className="ide-caret" aria-hidden="true">▾</span>
            </button>
            {menu === 'lang' && (
              <ul className="ide-menu" role="listbox" aria-label="Language">
                {languages.map(l => (
                  <li key={l.id}>
                    <button type="button" role="option" aria-selected={l.id === lang} onClick={() => chooseLanguage(l.id)}>
                      <i className={`ide-badge b-${l.id}`}>{badge[l.id]}</i>
                      {l.label}
                      {l.id === lang && <span className="ide-check">✓</span>}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="ide-menu-wrap">
            <button type="button" className="ide-btn" aria-haspopup="menu" aria-expanded={menu === 'examples'} onClick={() => setMenu(menu === 'examples' ? null : 'examples')}>
              📚 <span className="ide-hide-sm">Examples</span>
            </button>
            {menu === 'examples' && (
              <ul className="ide-menu" role="menu" aria-label="Examples">
                {examples[lang].map((ex, i) => (
                  <li key={ex.name}>
                    <button type="button" role="menuitem" onClick={() => loadExample(i)}>{ex.name}</button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
        <div className="ide-right">
          <button type="button" className="ide-icon ide-hide-sm" onClick={() => setFontSize(s => Math.max(12, s - 1))} title="Smaller text" aria-label="Smaller text">A−</button>
          <button type="button" className="ide-icon ide-hide-sm" onClick={() => setFontSize(s => Math.min(22, s + 1))} title="Bigger text" aria-label="Bigger text">A+</button>
          <button type="button" className="ide-icon" onClick={() => setDark(d => !d)} title={dark ? 'Light theme' : 'Dark theme'} aria-label="Toggle theme">{dark ? '☀️' : '🌙'}</button>
          <button type="button" className="ide-icon ide-hide-sm" onClick={copy} title="Copy code" aria-label="Copy code">{copied ? '✓' : '⧉'}</button>
          <button type="button" className="ide-icon ide-hide-sm" onClick={download} title={`Download ${language.file}`} aria-label="Download code">⬇</button>
          <button type="button" className="ide-icon" onClick={() => setFull(f => !f)} title={full ? 'Exit full screen (Esc)' : 'Full screen'} aria-label="Toggle full screen">{full ? '🗗' : '⛶'}</button>
          <button type="button" className="ide-run" onClick={run} disabled={running}>
            {running ? <span className="ide-spin" aria-hidden="true" /> : '▶'} {running ? 'Running' : 'Run'}
            <kbd className="ide-hide-sm">Ctrl ↵</kbd>
          </button>
        </div>
      </div>

      {/* Phone: Code / Input / Output tabs */}
      <div className="ide-tabs" role="tablist" aria-label="Editor panels">
        {(['code', 'input', 'output'] as Pane[]).map(p => (
          <button key={p} type="button" role="tab" aria-selected={pane === p} className={pane === p ? 'on' : ''} onClick={() => setPane(p)}>
            {p === 'code' ? language.file : p === 'input' ? `Input${stdin ? ' •' : ''}` : 'Output'}
            {p === 'output' && result && <i className={`ide-dot ${result.ok ? 'ok' : 'bad'}`} />}
          </button>
        ))}
      </div>

      <div className="ide-body">
        <section className="ide-code" aria-label="Code">
          <div className="ide-file">
            <span>{language.file}</span>
            <button type="button" className="ide-link" onClick={() => { setCode(language.starter); setResult(null); setStdin(''); }}>Reset</button>
          </div>
          <CodeMirror
            value={code}
            onChange={setCode}
            extensions={extensions}
            theme={dark ? oneDark : 'light'}
            height="100%"
            className="ide-cm"
            basicSetup={{ lineNumbers: true, foldGutter: false, highlightActiveLine: true, autocompletion: true }}
            aria-label="Code editor"
          />
        </section>

        <div className="ide-side">
          <section className="ide-input" aria-label="Input">
            <div className="ide-head">Input <small>values your program reads</small></div>
            <textarea value={stdin} onChange={e => setStdin(e.target.value)} placeholder={'One value per line, e.g.\n12\n30'} spellCheck={false} />
          </section>
          <section className="ide-output" aria-label="Output" aria-live="polite">
            <div className="ide-head">
              Output
              {(result || error || running) && <span className={`ide-status ${statusTone}`}>{statusText}</span>}
            </div>
            <pre className={error || (result && !result.ok) ? 'err' : undefined}>
              {running ? 'Running your code…' : error || output || (result ? '(no output)' : 'Press Run or Ctrl + Enter to see the output here.')}
            </pre>
          </section>
        </div>
      </div>

      {/* Status bar */}
      <div className="ide-foot">
        <span className={`ide-state ${statusTone}`}>● {statusText}</span>
        <span>{language.label}</span>
        {result?.time && <span>⏱ {result.time}s</span>}
        {result?.memory ? <span className="ide-hide-sm">{Math.round(result.memory / 1024)} MB</span> : null}
        <span className="ide-grow" />
        <span className="ide-hide-sm">Saved in this browser</span>
      </div>
    </div>
  );
}
