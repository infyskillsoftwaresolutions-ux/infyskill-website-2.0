'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { EditorView, keymap } from '@codemirror/view';
import { Prec } from '@codemirror/state';
import { python } from '@codemirror/lang-python';
import { java } from '@codemirror/lang-java';
import { cpp } from '@codemirror/lang-cpp';
import { javascript } from '@codemirror/lang-javascript';
import { infyDark, infyLight } from '@/lib/editor-theme';
import { completionsFor } from '@/lib/completions';
import { examples, languages, type LanguageId } from '@/lib/languages';
import { detectInputs, echoInputs, isMissingInputError, type InputField } from '@/lib/stdin-detect';

type Result = { status: string; ok: boolean; stdout: string; stderr: string; compileOutput: string; message: string; time: string | null; memory: number | null };
type Pane = 'code' | 'input' | 'output';

const langExtension = (id: LanguageId) => (id === 'python' ? python() : id === 'java' ? java() : id === 'javascript' ? javascript() : cpp());
const storageKey = (id: LanguageId) => `infyskill-code-${id}`;
const PREFS = 'infyskill-code-prefs';

// Ctrl+Enter / Cmd+Enter inside the editor runs the code. Highest priority, so the editor does not
// insert a new line first. It signals the component with an 'ide-run' event.
const runShortcut = Prec.highest(
  keymap.of([
    {
      key: 'Mod-Enter',
      preventDefault: true,
      run: view => {
        view.dom.dispatchEvent(new CustomEvent('ide-run', { bubbles: true }));
        return true;
      },
    },
  ]),
);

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
  const [ask, setAsk] = useState<string[] | null>(null);
  const [prefsReady, setPrefsReady] = useState(false);
  const [ran, setRan] = useState<{ fields: InputField[]; stdin: string } | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const fields = useMemo(() => detectInputs(code, lang), [code, lang]);

  // Restore preferences and the last code for this language (stored only in this browser).
  useEffect(() => {
    try {
      const p = JSON.parse(localStorage.getItem(PREFS) || '{}');
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (typeof p.dark === 'boolean') setDark(p.dark);
      if (typeof p.fontSize === 'number') setFontSize(p.fontSize);
      if (p.lang && languages.some(l => l.id === p.lang)) setLang(p.lang);
    } catch {}
    setPrefsReady(true);
  }, []);

  useEffect(() => {
    if (!prefsReady) return; // do not overwrite saved choices before they are restored
    try {
      localStorage.setItem(PREFS, JSON.stringify({ dark, fontSize, lang }));
    } catch {}
  }, [dark, fontSize, lang, prefsReady]);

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

  const extensions = useMemo(
    () => [
      langExtension(lang),
      ...completionsFor(lang),
      EditorView.lineWrapping,
      EditorView.theme({ '&': { fontSize: `${fontSize}px` } }),
      EditorView.contentAttributes.of({ 'aria-label': `${language.label} code editor` }),
      runShortcut,
    ],
    [lang, fontSize, language.label],
  );

  /** Run the code. Without `override`, first ask for input if the program needs it and the Input box lacks it. */
  const run = useCallback(async (override?: string) => {
    if (running) return;
    const input = override ?? stdin;
    if (override === undefined && fields.length) {
      const have = lang === 'python' || lang === 'javascript'
        ? input.split('\n').filter(l => l.trim() !== '').length
        : input.split(/\s+/).filter(Boolean).length;
      if (!input.trim() || have < fields.length) {
        const lines = input.split('\n');
        setAsk(fields.map((_, i) => lines[i] ?? ''));
        setPane('output');
        return;
      }
    }
    setAsk(null);
    setRan({ fields, stdin: input });
    setRunning(true);
    setError('');
    setResult(null);
    setPane('output');
    try {
      const res = await fetch('/api/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ language: lang, source: code, stdin: input }),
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
  }, [code, lang, running, stdin, full, fields]);

  // The editor's Ctrl+Enter shortcut sends an 'ide-run' event; run the code when it arrives.
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const onRun = () => void run();
    el.addEventListener('ide-run', onRun);
    return () => el.removeEventListener('ide-run', onRun);
  }, [run]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // Inside the code area the editor handles Ctrl+Enter itself (see the keymap above).
      const target = e.target as HTMLElement;
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && !target.closest('.ide-ask') && !target.closest('.cm-editor')) {
        e.preventDefault();
        run();
      }
      if (e.key === 'Escape') {
        setAsk(a => {
          if (!a) setFull(false);
          return null;
        });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [run]);

  function submitAsk(values: string[]) {
    const input = values.join('\n');
    setStdin(input);
    run(input);
  }

  function chooseLanguage(id: LanguageId) {
    setLang(id);
    setResult(null);
    setError('');
    setMenu(null);
    setPane('code');
    setAsk(null);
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

  const missingInput = !!result && !result.ok && isMissingInputError(`${result.stderr}\n${result.message}`);
  const ranEmpty = !!result && !!ran && ran.fields.length > 0 && !ran.stdin.trim() && !missingInput;
  const stdoutSegs = result?.stdout ? (ran ? echoInputs(result.stdout, ran.fields, ran.stdin) : [{ text: result.stdout }]) : [];
  const before = result ? [result.compileOutput].filter(Boolean).join('\n') : '';
  const after = result ? [result.stderr, result.message].filter(Boolean).join('\n') : '';
  const hasOutput = !!(before || stdoutSegs.length || after);
  const statusText = running ? 'Running…' : error ? 'Error' : missingInput ? 'Needs input' : result ? (result.ok && result.status === 'Accepted' ? '✓ Success' : result.status) : 'Ready';
  const statusTone = running ? 'run' : missingInput ? 'warn' : error || (result && !result.ok) ? 'bad' : result ? 'ok' : 'idle';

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
          <button type="button" className="ide-run" onClick={() => run()} disabled={running}>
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
            <button type="button" className="ide-link" onClick={() => { setCode(language.starter); setResult(null); setStdin(''); setAsk(null); }}>Reset</button>
          </div>
          <CodeMirror
            value={code}
            onChange={setCode}
            extensions={extensions}
            theme={dark ? infyDark : infyLight}
            height="100%"
            className="ide-cm"
            basicSetup={{ lineNumbers: true, foldGutter: false, highlightActiveLine: true, autocompletion: true }}
            aria-label="Code editor"
          />
        </section>

        <div className="ide-side">
          <section className={`ide-input${missingInput ? ' glow' : ''}`} aria-label="Input">
            <div className="ide-head">Input <small>values your program reads</small></div>
            <textarea value={stdin} onChange={e => setStdin(e.target.value)} placeholder={'One value per line, e.g.\n12\n30'} spellCheck={false} />
          </section>
          <section className="ide-output" aria-label="Output" aria-live="polite">
            <div className="ide-head">
              Output
              {(result || error || running) && <span className={`ide-status ${statusTone}`}>{statusText}</span>}
            </div>
            <pre className={error || (result && !result.ok && !missingInput) ? 'err' : undefined}>
              {missingInput && (
                <span className="ide-note warn">
                  ⌨️ <b>Your program asked for input, but the Input box was empty.</b>
                  {'\n'}Type the values in <b>Input</b> (one per line) and press Run again.
                </span>
              )}
              {ranEmpty && (
                <span className="ide-note info">
                  ℹ️ Your program reads input, but it ran with an empty Input box, so some results may be missing.
                </span>
              )}
              {running
                ? 'Running your code…'
                : error
                  ? error
                  : hasOutput
                    ? (
                      <>
                        {before && <span className="ide-err">{before}{'\n'}</span>}
                        {stdoutSegs.map((seg, i) => (seg.typed ? <span key={i} className="ide-typed">{seg.text}</span> : <span key={i}>{seg.text}</span>))}
                        {after && <span className={missingInput ? 'ide-err dim' : 'ide-err'}>{stdoutSegs.length && !stdoutSegs[stdoutSegs.length - 1].text.endsWith('\n') ? '\n' : ''}{after}</span>}
                      </>
                    )
                    : result
                      ? '(no output)'
                      : 'Press Run or Ctrl + Enter to see the output here.'}
            </pre>
          </section>
          {ask && (
            <AskPanel
              fields={fields}
              values={ask}
              onChange={setAsk}
              onRun={() => submitAsk(ask)}
              onSkip={() => run('')}
              onCancel={() => setAsk(null)}
            />
          )}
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


/** "Your program needs input" panel shown before running. */
function AskPanel({ fields, values, onChange, onRun, onSkip, onCancel }: {
  fields: InputField[];
  values: string[];
  onChange: (v: string[]) => void;
  onRun: () => void;
  onSkip: () => void;
  onCancel: () => void;
}) {
  const n = fields.length;
  return (
    <div className="ide-ask" role="dialog" aria-modal="true" aria-labelledby="ide-ask-title">
      <form
        className="ide-ask-card"
        onSubmit={e => {
          e.preventDefault();
          onRun();
        }}
      >
        <div className="ide-ask-top">
          <span className="ide-ask-icon" aria-hidden="true">⌨️</span>
          <div>
            <h3 id="ide-ask-title">Your program needs input</h3>
            <p>It asks for {n === 1 ? '1 value' : `${n} values`}. Type {n === 1 ? 'it' : 'them'} below, then run.</p>
          </div>
        </div>
        <div className="ide-ask-fields">
          {fields.map((f, i) => (
            <label key={i}>
              <span>{f.label} <small>line {f.line}</small></span>
              <input
                value={values[i] ?? ''}
                autoFocus={i === 0}
                placeholder={f.hint || 'Type a value'}
                spellCheck={false}
                autoComplete="off"
                onChange={e => onChange(values.map((v, j) => (j === i ? e.target.value : v)))}
                onKeyDown={e => {
                  if (e.key === 'Enter' && i < n - 1) {
                    e.preventDefault();
                    const next = (e.currentTarget.closest('form')?.querySelectorAll('input') ?? [])[i + 1] as HTMLInputElement | undefined;
                    next?.focus();
                  }
                }}
              />
            </label>
          ))}
        </div>
        <div className="ide-ask-go">
          <button type="submit" className="ide-run">▶ Run with {n === 1 ? 'this value' : 'these values'}</button>
          <button type="button" className="ide-link" onClick={onCancel}>Cancel</button>
        </div>
        <p className="ide-ask-tip">
          Values are also saved in the Input box, so next time just press Run.{' '}
          <button type="button" className="ide-link" onClick={onSkip}>Run without input</button>
        </p>
      </form>
    </div>
  );
}
