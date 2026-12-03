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
import { canBeMain, checkFileName, MAX_FILES, newFileCode, starterProjects, withExtension, type ProjectFile } from '@/lib/projects';
import { makeZip } from '@/lib/zip';
import { detectInputs, echoInputs, isMissingInputError, type InputField } from '@/lib/stdin-detect';

type Result = { status: string; ok: boolean; stdout: string; stderr: string; compileOutput: string; message: string; time: string | null; memory: number | null };
type Pane = 'code' | 'input' | 'output';
type Project = { files: ProjectFile[]; main: string; active: string; open: string[] };
type AskField = InputField & { file?: string };
type NameEdit = { mode: 'new' } | { mode: 'rename'; name: string };

const langExtension = (id: LanguageId) => (id === 'python' ? python() : id === 'java' ? java() : id === 'javascript' ? javascript() : cpp());
const storageKey = (id: LanguageId) => `infyskill-code-${id}`; // older single-file save
const projectKey = (id: LanguageId) => `infyskill-project-${id}`;
const PREFS = 'infyskill-code-prefs';
const isWide = () => typeof window !== 'undefined' && window.innerWidth >= 900;
const isPlainText = (name: string) => /\.(txt|csv|json)$/i.test(name);

const single = (name: string, code: string): Project => ({ files: [{ name, code }], main: name, active: name, open: [name] });

function validProject(p: unknown): p is Project {
  if (!p || typeof p !== 'object') return false;
  const x = p as Project;
  return (
    Array.isArray(x.files) && x.files.length > 0 && x.files.every(f => f && typeof f.name === 'string' && typeof f.code === 'string') &&
    x.files.some(f => f.name === x.main) && x.files.some(f => f.name === x.active) && Array.isArray(x.open)
  );
}

/** The saved project for a language (stored only in this browser), or its starter file. */
function loadProject(id: LanguageId): Project {
  const l = languages.find(x => x.id === id)!;
  try {
    const p = JSON.parse(localStorage.getItem(projectKey(id)) || 'null');
    if (validProject(p)) {
      const names = p.files.map(f => f.name);
      const open = p.open.filter(n => names.includes(n));
      return { ...p, open: open.includes(p.active) ? open : [...open, p.active] };
    }
  } catch {}
  let code: string | null = null;
  try {
    code = localStorage.getItem(storageKey(id));
  } catch {}
  return single(l.file, code ?? l.starter);
}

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
  const [project, setProject] = useState<Project>(() => single(language.file, language.starter));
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
  const [showFiles, setShowFiles] = useState(false);
  const [nameEdit, setNameEdit] = useState<NameEdit | null>(null);
  const [draftName, setDraftName] = useState('');
  const [nameError, setNameError] = useState('');
  const rootRef = useRef<HTMLDivElement>(null);

  const { files, main, active, open } = project;
  const activeFile = files.find(f => f.name === active) ?? files[0];
  const code = activeFile.code;
  const isMulti = files.length > 1 || files[0].name !== language.file;

  // Input boxes to ask for before running. In a project, look at every file (MAIN first).
  const fields: AskField[] = useMemo(() => {
    if (!isMulti) return detectInputs(files[0].code, lang);
    const ordered = [...files].sort((a, b) => (a.name === main ? -1 : b.name === main ? 1 : 0));
    return ordered.filter(f => canBeMain(f.name, lang)).flatMap(f => detectInputs(f.code, lang).map(x => ({ ...x, file: f.name })));
  }, [files, main, lang, isMulti]);

  // Restore preferences (stored only in this browser).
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

  // Load this language's project when the language changes.
  useEffect(() => {
    const p = loadProject(lang);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setProject(p);
    setShowFiles(p.files.length > 1 && isWide());
    setNameEdit(null);
  }, [lang]);

  useEffect(() => {
    const t = setTimeout(() => {
      try {
        localStorage.setItem(projectKey(lang), JSON.stringify(project));
      } catch {}
    }, 400);
    return () => clearTimeout(t);
  }, [project, lang]);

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

  // Keep the active file's tab in view.
  useEffect(() => {
    const tab = rootRef.current?.querySelector<HTMLElement>('.ide-ftab.on');
    const strip = tab?.parentElement;
    if (!tab || !strip) return;
    if (tab.offsetLeft < strip.scrollLeft) strip.scrollLeft = tab.offsetLeft;
    else if (tab.offsetLeft + tab.offsetWidth > strip.scrollLeft + strip.clientWidth) strip.scrollLeft = tab.offsetLeft + tab.offsetWidth - strip.clientWidth;
  }, [active, open]);

  const plain = isPlainText(active);
  const extensions = useMemo(
    () => [
      ...(plain ? [] : [langExtension(lang), ...completionsFor(lang)]),
      EditorView.lineWrapping,
      EditorView.theme({ '&': { fontSize: `${fontSize}px` } }),
      EditorView.contentAttributes.of({ 'aria-label': `${language.label} code editor` }),
      runShortcut,
    ],
    [lang, fontSize, language.label, plain],
  );

  const setCode = useCallback((value: string) => {
    setProject(p => ({ ...p, files: p.files.map(f => (f.name === p.active ? { ...f, code: value } : f)) }));
  }, []);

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
        body: JSON.stringify(
          isMulti
            ? { language: lang, files: files.map(f => ({ name: f.name, code: f.code })), main, stdin: input }
            : { language: lang, source: files[0].code, stdin: input },
        ),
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
  }, [files, main, isMulti, lang, running, stdin, full, fields]);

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
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && !target.closest('.ide-ask') && !target.closest('.cm-editor') && !target.closest('.ide-fname')) {
        e.preventDefault();
        run();
      }
      if (e.key === 'Escape') {
        if (target.closest('.ide-fname')) return; // the name box handles its own Escape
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

  function clearRun() {
    setResult(null);
    setError('');
    setAsk(null);
  }

  function chooseLanguage(id: LanguageId) {
    setLang(id);
    clearRun();
    setMenu(null);
    setPane('code');
  }

  const confirmReplace = () => !isMulti || window.confirm('Replace your current files with this example?');

  function loadExample(i: number) {
    if (!confirmReplace()) return;
    const ex = examples[lang][i];
    setProject(single(language.file, ex.code));
    setShowFiles(false);
    setStdin(ex.stdin ?? '');
    clearRun();
    setMenu(null);
    setPane('code');
  }

  function loadStarterProject(i: number) {
    const sp = starterProjects[lang][i];
    if (isMulti && !window.confirm(`Replace your current files with the ${sp.name} project?`)) return;
    setProject({ files: sp.files.map(f => ({ ...f })), main: sp.main, active: sp.main, open: [sp.main, ...sp.files.filter(f => f.name !== sp.main).slice(0, 2).map(f => f.name)] });
    setShowFiles(isWide());
    setStdin(sp.stdin ?? '');
    clearRun();
    setMenu(null);
    setPane('code');
  }

  function reset() {
    if (isMulti && !window.confirm('Start again with a single starter file? Your other files will be removed.')) return;
    setProject(single(language.file, language.starter));
    setStdin('');
    clearRun();
  }

  /* ----------------------------- Files ----------------------------- */
  function openFile(name: string) {
    setProject(p => ({ ...p, active: name, open: p.open.includes(name) ? p.open : [...p.open, name] }));
    setPane('code');
    if (!isWide()) setShowFiles(false); // phone: back to the code
  }

  function closeTab(name: string) {
    setProject(p => {
      if (p.open.length <= 1) return p;
      const i = p.open.indexOf(name);
      const nextOpen = p.open.filter(n => n !== name);
      const nextActive = p.active === name ? nextOpen[Math.max(0, i - 1)] : p.active;
      return { ...p, open: nextOpen, active: nextActive };
    });
  }

  function startNew() {
    setShowFiles(true);
    setNameEdit({ mode: 'new' });
    setDraftName('');
    setNameError('');
  }

  function startRename(name: string) {
    setNameEdit({ mode: 'rename', name });
    setDraftName(name);
    setNameError('');
  }

  function cancelName() {
    setNameEdit(null);
    setNameError('');
  }

  function commitName() {
    if (!nameEdit) return;
    if (!draftName.trim()) return cancelName();
    const name = withExtension(draftName, lang);
    if (nameEdit.mode === 'rename' && name === nameEdit.name) return cancelName();
    if (nameEdit.mode === 'new' && files.length >= MAX_FILES) return setNameError(`A project can have up to ${MAX_FILES} files.`);
    const others = files.map(f => f.name).filter(n => nameEdit.mode === 'new' || n !== nameEdit.name);
    const problem = checkFileName(name, lang, others);
    if (problem) return setNameError(problem);

    if (nameEdit.mode === 'new') {
      setProject(p => ({ ...p, files: [...p.files, { name, code: newFileCode(name, lang) }], active: name, open: [...p.open, name] }));
    } else {
      const old = nameEdit.name;
      setProject(p => {
        const nextFiles = p.files.map(f => (f.name === old ? { ...f, name } : f));
        let nextMain = p.main === old ? name : p.main;
        if (!canBeMain(nextMain, lang)) nextMain = nextFiles.find(f => canBeMain(f.name, lang))?.name ?? nextMain;
        return {
          files: nextFiles,
          main: nextMain,
          active: p.active === old ? name : p.active,
          open: p.open.map(n => (n === old ? name : n)),
        };
      });
    }
    cancelName();
    clearRun();
  }

  function deleteFile(name: string) {
    if (files.length <= 1 || !window.confirm(`Delete ${name}? This cannot be undone.`)) return;
    setProject(p => {
      const nextFiles = p.files.filter(f => f.name !== name);
      const nextOpen = p.open.filter(n => n !== name);
      const nextActive = p.active === name ? (nextOpen[0] ?? nextFiles[0].name) : p.active;
      const nextMain = p.main === name ? (nextFiles.find(f => canBeMain(f.name, lang))?.name ?? nextFiles[0].name) : p.main;
      return { files: nextFiles, main: nextMain, active: nextActive, open: nextOpen.length ? nextOpen : [nextActive] };
    });
    clearRun();
  }

  function setMain(name: string) {
    setProject(p => ({ ...p, main: name }));
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {}
  }

  function download() {
    const blob = isMulti
      ? new Blob([makeZip(files.map(f => ({ name: f.name, content: f.code }))) as BlobPart], { type: 'application/zip' })
      : new Blob([code], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = isMulti ? `${language.label.toLowerCase().replace(/\W/g, '')}-project.zip` : language.file;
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
  const fileCount = `${files.length} file${files.length === 1 ? '' : 's'}`;

  const nameBox = (
    <form
      className="ide-fname"
      onSubmit={e => {
        e.preventDefault();
        commitName();
      }}
    >
      <input
        value={draftName}
        autoFocus
        spellCheck={false}
        autoComplete="off"
        aria-label={nameEdit?.mode === 'rename' ? 'New file name' : 'File name'}
        placeholder={`e.g. ${lang === 'java' ? 'Car.java' : lang === 'python' ? 'shapes.py' : lang === 'javascript' ? 'utils.js' : lang === 'c' ? 'utils.c' : 'utils.cpp'}`}
        onChange={e => {
          setDraftName(e.target.value);
          setNameError('');
        }}
        onKeyDown={e => {
          if (e.key === 'Escape') {
            e.preventDefault();
            cancelName();
          }
        }}
        onBlur={() => !nameError && commitName()}
      />
      {nameError && <small role="alert">{nameError}</small>}
    </form>
  );

  return (
    <div ref={rootRef} className={`ide${dark ? ' dark' : ''}${full ? ' full' : ''}${showFiles ? ' with-files' : ''}`} data-pane={pane}>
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
          <button type="button" className={`ide-btn ide-hide-sm${showFiles ? ' on' : ''}`} aria-pressed={showFiles} onClick={() => setShowFiles(s => !s)} title="Show or hide the files panel">
            🗂 <span className="ide-hide-sm">Files</span>
            {files.length > 1 && <span className="ide-count">{files.length}</span>}
          </button>
          <div className="ide-menu-wrap">
            <button type="button" className="ide-btn" aria-haspopup="menu" aria-expanded={menu === 'examples'} onClick={() => setMenu(menu === 'examples' ? null : 'examples')}>
              📚 <span className="ide-hide-sm">Examples</span>
            </button>
            {menu === 'examples' && (
              <ul className="ide-menu wide" role="menu" aria-label="Examples">
                <li className="ide-menu-h" role="presentation">Single file</li>
                {examples[lang].map((ex, i) => (
                  <li key={ex.name}>
                    <button type="button" role="menuitem" onClick={() => loadExample(i)}>{ex.name}</button>
                  </li>
                ))}
                <li className="ide-menu-h" role="presentation">Multi-file projects</li>
                {starterProjects[lang].map((sp, i) => (
                  <li key={sp.name}>
                    <button type="button" role="menuitem" onClick={() => loadStarterProject(i)}>
                      <span>
                        {sp.name}
                        <small>{sp.files.length} files · {sp.about}</small>
                      </span>
                    </button>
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
          <button type="button" className="ide-icon ide-hide-sm" onClick={copy} title={`Copy ${active}`} aria-label="Copy code">{copied ? '✓' : '⧉'}</button>
          <button type="button" className="ide-icon ide-hide-sm" onClick={download} title={isMulti ? 'Download all files (.zip)' : `Download ${language.file}`} aria-label="Download code">⬇</button>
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
            {p === 'code' ? 'Code' : p === 'input' ? `Input${stdin ? ' •' : ''}` : 'Output'}
            {p === 'output' && result && <i className={`ide-dot ${result.ok ? 'ok' : 'bad'}`} />}
          </button>
        ))}
      </div>

      <div className="ide-body">
        {showFiles && (
          <aside className="ide-files" aria-label="Files">
            <div className="ide-files-h">
              Files
              <span>
                <button type="button" onClick={startNew} title="New file" aria-label="New file">＋</button>
                <button type="button" className="ide-files-x" onClick={() => setShowFiles(false)} title="Hide files" aria-label="Hide files">✕</button>
              </span>
            </div>
            <ul>
              {files.map(f => (
                <li key={f.name} className={f.name === active ? 'on' : undefined}>
                  {nameEdit?.mode === 'rename' && nameEdit.name === f.name ? (
                    nameBox
                  ) : (
                    <>
                      <button type="button" className="ide-fbtn" onClick={() => openFile(f.name)} onDoubleClick={() => startRename(f.name)} aria-current={f.name === active ? 'true' : undefined}>
                        <i className={`ide-fdot ${isPlainText(f.name) ? 'txt' : /\.(h|hpp)$/.test(f.name) ? 'hdr' : `b-${lang}`}`} aria-hidden="true" />
                        <span className="ide-fn">{f.name}</span>
                      </button>
                      {f.name === main && isMulti && <em className="ide-main" title="The program starts here">▶ MAIN</em>}
                      <span className="ide-facts">
                        {f.name !== main && canBeMain(f.name, lang) && (
                          <button type="button" onClick={() => setMain(f.name)} title={`Start the program from ${f.name}`} aria-label={`Set ${f.name} as main`}>▶</button>
                        )}
                        <button type="button" onClick={() => startRename(f.name)} title="Rename" aria-label={`Rename ${f.name}`}>✎</button>
                        {files.length > 1 && (
                          <button type="button" onClick={() => deleteFile(f.name)} title="Delete" aria-label={`Delete ${f.name}`}>🗑</button>
                        )}
                      </span>
                    </>
                  )}
                </li>
              ))}
              {nameEdit?.mode === 'new' && <li className="on">{nameBox}</li>}
            </ul>
            {nameEdit?.mode !== 'new' && (
              <button type="button" className="ide-newf" onClick={startNew}>＋ New file</button>
            )}
            <p className="ide-files-tip">
              {lang === 'java'
                ? 'All files run together. The ▶ MAIN class needs a main() method. Each public class goes in a file with the same name.'
                : lang === 'python'
                  ? 'All files run together. Use import to use code from another file. The ▶ MAIN file runs first.'
                  : lang === 'javascript'
                    ? 'All files run together. Use require("./file") to use another file. The ▶ MAIN file runs first.'
                    : 'All files are compiled together. Put shared declarations in a .h file and #include it.'}
            </p>
          </aside>
        )}

        <section className="ide-code" aria-label="Code">
          <div className="ide-file">
            {isMulti ? (
              <div className="ide-ftabs" role="tablist" aria-label="Open files">
                {open.map(n => (
                  <span key={n} className={`ide-ftab${n === active ? ' on' : ''}`}>
                    <button type="button" role="tab" aria-selected={n === active} onClick={() => openFile(n)}>{n}</button>
                    {open.length > 1 && <button type="button" className="x" onClick={() => closeTab(n)} aria-label={`Close ${n}`} title="Close tab">✕</button>}
                  </span>
                ))}
              </div>
            ) : (
              <span>{language.file}</span>
            )}
            <button type="button" className="ide-link" onClick={reset}>Reset</button>
          </div>
          {/* Phone: pick a file */}
          <div className="ide-fsel">
            <select value={active} onChange={e => openFile(e.target.value)} aria-label="Choose a file">
              {files.map(f => (
                <option key={f.name} value={f.name}>{f.name}{f.name === main && isMulti ? '  (MAIN)' : ''}</option>
              ))}
            </select>
            <button type="button" className="ide-icon" onClick={() => setShowFiles(true)} aria-label="Manage files" title="Manage files">🗂</button>
            <button type="button" className="ide-icon" onClick={startNew} aria-label="New file" title="New file">＋</button>
          </div>
          <CodeMirror
            key={`${lang}:${active}`}
            value={code}
            onChange={setCode}
            extensions={extensions}
            theme={dark ? infyDark : infyLight}
            height="100%"
            className="ide-cm"
            basicSetup={{ lineNumbers: true, foldGutter: false, highlightActiveLine: true, autocompletion: !plain }}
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
              {(result || error || running) && <span className={`ide-status ${statusTone}`}>{statusText}{isMulti && result?.ok ? ` · ${fileCount}` : ''}</span>}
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
                ? isMulti ? `Building and running ${fileCount}…` : 'Running your code…'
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
        <span>{language.label}{isMulti ? ` · ${fileCount}` : ''}</span>
        {result?.time && <span>⏱ {result.time}s</span>}
        {result?.memory ? <span className="ide-hide-sm">{Math.round(result.memory / 1024)} MB</span> : null}
        <span className="ide-grow" />
        {isMulti && <span>▶ {main} runs first</span>}
        <span className="ide-hide-sm">Saved in this browser</span>
      </div>
    </div>
  );
}


/** "Your program needs input" panel shown before running. */
function AskPanel({ fields, values, onChange, onRun, onSkip, onCancel }: {
  fields: AskField[];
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
              <span>{f.label} <small>{f.file ? `${f.file} · ` : ''}line {f.line}</small></span>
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
