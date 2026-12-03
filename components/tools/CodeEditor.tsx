'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { EditorView, keymap } from '@codemirror/view';
import { Prec } from '@codemirror/state';
import { python } from '@codemirror/lang-python';
import { java } from '@codemirror/lang-java';
import { cpp } from '@codemirror/lang-cpp';
import { javascript } from '@codemirror/lang-javascript';
import { html } from '@codemirror/lang-html';
import { css } from '@codemirror/lang-css';
import { infyDark, infyLight } from '@/lib/editor-theme';
import { completionsFor } from '@/lib/completions';
import { examples, languages, type LanguageId } from '@/lib/languages';
import { canBeMain, checkFileName, MAX_FILES, newFileCode, starterProjects, withExtension, type ProjectFile } from '@/lib/projects';
import { makeZip } from '@/lib/zip';
import { detectInputs, echoInputs, isMissingInputError, type InputField } from '@/lib/stdin-detect';
import {
  buildPreview, cleanImageName, dataUrlToBytes, isDataFile, MAX_IMAGE_CHARS, MAX_IMAGES_CHARS, prepareImage, RASTER_IMAGE, standalonePage, webDefaultFiles,
} from '@/lib/web';

type ConsoleLine = { level: string; text: string };
type Result = { status: string; ok: boolean; stdout: string; stderr: string; compileOutput: string; message: string; time: string | null; memory: number | null };
type Pane = 'code' | 'input' | 'output';
type Project = { files: ProjectFile[]; main: string; active: string; open: string[] };
type AskField = InputField & { file?: string };
type NameEdit = { mode: 'new' } | { mode: 'rename'; name: string };

/** Syntax highlighting for a file (web projects mix HTML, CSS and JS). */
function langExtension(id: LanguageId, fileName: string) {
  if (id === 'web') return /\.html$/i.test(fileName) ? html() : /\.css$/i.test(fileName) ? css() : /\.js$/i.test(fileName) ? javascript() : null;
  return id === 'python' ? python() : id === 'java' ? java() : id === 'javascript' ? javascript() : cpp();
}
const storageKey = (id: LanguageId) => `infyskill-code-${id}`; // older single-file save
const projectKey = (id: LanguageId) => `infyskill-project-${id}`;
const PREFS = 'infyskill-code-prefs';
const isWide = () => typeof window !== 'undefined' && window.innerWidth >= 900;
const isPlainText = (name: string) => /\.(txt|csv|json)$/i.test(name);

const single = (name: string, code: string): Project => ({ files: [{ name, code }], main: name, active: name, open: [name] });
const webStarter = (): Project => ({ files: webDefaultFiles.map(f => ({ ...f })), main: 'index.html', active: 'index.html', open: webDefaultFiles.map(f => f.name) });
/** A fresh project for a language: one starter file, or index.html + style.css + script.js for web. */
const starterProject = (id: LanguageId): Project => {
  const l = languages.find(x => x.id === id)!;
  return id === 'web' ? webStarter() : single(l.file, l.starter);
};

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
  return code === null ? starterProject(id) : single(l.file, code);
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

const badge: Record<LanguageId, string> = { python: 'Py', java: 'Jv', c: 'C', cpp: 'C++', javascript: 'JS', web: '</>' };
/** Colour of the small square before a file name. */
function fileDot(f: ProjectFile, lang: LanguageId) {
  if (lang === 'web') {
    if (isDataFile(f) || /\.svg$/i.test(f.name)) return 'img';
    return /\.html$/i.test(f.name) ? 'html' : /\.css$/i.test(f.name) ? 'css' : /\.js$/i.test(f.name) ? 'b-javascript' : 'txt';
  }
  return isPlainText(f.name) ? 'txt' : /\.(h|hpp)$/.test(f.name) ? 'hdr' : `b-${lang}`;
}

const PREVIEW_SANDBOX ='allow-scripts allow-modals allow-forms allow-popups allow-popups-to-escape-sandbox';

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
  const [saveFailed, setSaveFailed] = useState(false);
  // Web mode: live preview + console
  const [auto, setAuto] = useState(true);
  const [previewDoc, setPreviewDoc] = useState('');
  const [previewPage, setPreviewPage] = useState('index.html');
  const [previewKey, setPreviewKey] = useState(0);
  const [consoleLines, setConsoleLines] = useState<ConsoleLine[]>([]);
  const [uploadNote, setUploadNote] = useState('');
  const rootRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const uploadRef = useRef<HTMLInputElement>(null);

  const { files, main, active, open } = project;
  const activeFile = files.find(f => f.name === active) ?? files[0];
  const code = activeFile.code;
  const isWeb = lang === 'web';
  const isMulti = isWeb || files.length > 1 || files[0].name !== language.file;
  const activeIsData = isDataFile(activeFile);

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
      if (typeof p.auto === 'boolean') setAuto(p.auto);
      if (p.lang && languages.some(l => l.id === p.lang)) setLang(p.lang);
    } catch {}
    setPrefsReady(true);
  }, []);

  useEffect(() => {
    if (!prefsReady) return; // do not overwrite saved choices before they are restored
    try {
      localStorage.setItem(PREFS, JSON.stringify({ dark, fontSize, lang, auto }));
    } catch {}
  }, [dark, fontSize, lang, auto, prefsReady]);

  // Load this language's project when the language changes.
  useEffect(() => {
    const p = loadProject(lang);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setProject(p);
    setShowFiles(p.files.length > 1 && isWide());
    setNameEdit(null);
    setPreviewPage(p.main);
    setConsoleLines([]);
  }, [lang]);

  useEffect(() => {
    const t = setTimeout(() => {
      try {
        localStorage.setItem(projectKey(lang), JSON.stringify(project));
        setSaveFailed(false);
      } catch {
        setSaveFailed(true); // usually: too many large images for this browser's storage
      }
    }, 400);
    return () => clearTimeout(t);
  }, [project, lang]);

  /** Rebuild the web preview now. */
  const refreshPreview = useCallback(() => {
    setConsoleLines([]);
    setPreviewDoc(buildPreview(files, files.some(f => f.name === previewPage) ? previewPage : main));
    setPreviewKey(k => k + 1);
  }, [files, previewPage, main]);

  // Web mode with Auto on: update the preview shortly after typing stops.
  useEffect(() => {
    if (!isWeb || !auto) return;
    const t = setTimeout(refreshPreview, previewDoc ? 600 : 0);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isWeb, auto, files, previewPage]);

  // Messages from the preview frame: console output, errors and clicks on links to other pages.
  useEffect(() => {
    if (!isWeb) return;
    const onMessage = (e: MessageEvent) => {
      if (!frameRef.current || e.source !== frameRef.current.contentWindow) return;
      const data = e.data as { infyPreview?: number; level?: string; text?: string; nav?: string };
      if (!data || data.infyPreview !== 1) return;
      if (typeof data.nav === 'string') setPreviewPage(data.nav);
      else if (typeof data.text === 'string') {
        const line = { level: String(data.level || 'log'), text: data.text.slice(0, 2000) };
        setConsoleLines(lines => [...lines.slice(-199), line]);
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [isWeb]);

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

  const fileLang = langExtension(lang, active);
  const plain = isPlainText(active) || !fileLang;
  const extensions = useMemo(
    () => [
      ...(plain || !fileLang ? [] : [fileLang, ...completionsFor(lang)]),
      EditorView.lineWrapping,
      EditorView.theme({ '&': { fontSize: `${fontSize}px` } }),
      EditorView.contentAttributes.of({ 'aria-label': `${language.label} code editor` }),
      runShortcut,
    ],
    // fileLang changes with the active file's type (HTML / CSS / JS), which `active` covers.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [lang, fontSize, language.label, plain, active],
  );

  const setCode = useCallback((value: string) => {
    setProject(p => ({ ...p, files: p.files.map(f => (f.name === p.active ? { ...f, code: value } : f)) }));
  }, []);

  /** Run the code. Without `override`, first ask for input if the program needs it and the Input box lacks it. */
  const run = useCallback(async (override?: string) => {
    if (isWeb) {
      // Web pages run in the browser: just rebuild the preview.
      refreshPreview();
      setPane('output');
      return;
    }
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
  }, [files, main, isMulti, lang, running, stdin, full, fields, isWeb, refreshPreview]);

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
    setPreviewPage(sp.main);
    clearRun();
    setMenu(null);
    setPane('code');
  }

  function reset() {
    const msg = isWeb ? 'Start again with the starter page? Your files and images will be removed.' : 'Start again with a single starter file? Your other files will be removed.';
    if (isMulti && !window.confirm(msg)) return;
    setProject(starterProject(lang));
    setPreviewPage('index.html');
    setStdin('');
    clearRun();
  }

  /** Add pictures to a web project (resized and stored in this browser). */
  async function uploadImages(list: FileList | null) {
    if (!list?.length) return;
    setUploadNote('');
    let current = files;
    const added: string[] = [];
    for (const file of Array.from(list)) {
      try {
        if (current.length >= MAX_FILES) throw new Error(`A project can have up to ${MAX_FILES} files.`);
        const { dataUrl, ext } = await prepareImage(file);
        if (dataUrl.length > MAX_IMAGE_CHARS) throw new Error(`${file.name} is too large. Please use an image under 1 MB.`);
        const used = current.filter(isDataFile).reduce((n, f) => n + f.code.length, 0);
        if (used + dataUrl.length > MAX_IMAGES_CHARS) throw new Error('Your images are too large in total. Remove one or use smaller pictures.');
        const name = cleanImageName(file.name, ext, current.map(f => f.name));
        current = [...current, { name, code: dataUrl }];
        added.push(name);
      } catch (err) {
        setUploadNote(err instanceof Error ? err.message : 'Could not add this image.');
      }
    }
    if (uploadRef.current) uploadRef.current.value = '';
    if (!added.length) return;
    const last = added[added.length - 1];
    setProject(p => ({ ...p, files: [...p.files, ...current.slice(p.files.length)], active: last, open: p.open.includes(last) ? p.open : [...p.open, last] }));
    setShowFiles(true);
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
    if (isWeb && nameEdit.mode === 'new' && RASTER_IMAGE.test(name)) return setNameError('To add a picture, use ⇪ Upload image.');
    if (nameEdit.mode === 'rename' && isDataFile(files.find(f => f.name === nameEdit.name)!) !== RASTER_IMAGE.test(name) && !/\.svg$/i.test(name)) {
      return setNameError('Keep the same type of file (for an image, keep its picture extension).');
    }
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
      // For a picture, copy the HTML that shows it.
      await navigator.clipboard.writeText(activeIsData ? `<img src="${active}" alt="">` : code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {}
  }

  function download() {
    // Pictures go into the zip as real image files, so index.html opens with them after unzipping.
    const entries = files.map(f => ({ name: f.name, content: isDataFile(f) ? dataUrlToBytes(f.code) : f.code }));
    const blob = isMulti ? new Blob([makeZip(entries) as BlobPart], { type: 'application/zip' }) : new Blob([code], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = isWeb ? 'my-website.zip' : isMulti ? `${language.label.toLowerCase().replace(/\W/g, '')}-project.zip` : language.file;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  /** Show the web page full size in a new tab (still sandboxed). */
  function openInNewTab() {
    const doc = buildPreview(files, files.some(f => f.name === previewPage) ? previewPage : main);
    const url = URL.createObjectURL(new Blob([standalonePage(doc, `${previewPage} – preview`)], { type: 'text/html' }));
    window.open(url, '_blank', 'noopener');
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  }

  const missingInput = !!result && !result.ok && isMissingInputError(`${result.stderr}\n${result.message}`);
  const ranEmpty = !!result && !!ran && ran.fields.length > 0 && !ran.stdin.trim() && !missingInput;
  const stdoutSegs = result?.stdout ? (ran ? echoInputs(result.stdout, ran.fields, ran.stdin) : [{ text: result.stdout }]) : [];
  const before = result ? [result.compileOutput].filter(Boolean).join('\n') : '';
  const after = result ? [result.stderr, result.message].filter(Boolean).join('\n') : '';
  const hasOutput = !!(before || stdoutSegs.length || after);
  const webErrors = consoleLines.filter(l => l.level === 'error').length;
  const statusText = isWeb
    ? webErrors ? `${webErrors} error${webErrors === 1 ? '' : 's'}` : auto ? 'Live' : 'Auto off'
    : running ? 'Running…' : error ? 'Error' : missingInput ? 'Needs input' : result ? (result.ok && result.status === 'Accepted' ? '✓ Success' : result.status) : 'Ready';
  const statusTone = isWeb
    ? webErrors ? 'bad' : auto ? 'ok' : 'idle'
    : running ? 'run' : missingInput ? 'warn' : error || (result && !result.ok) ? 'bad' : result ? 'ok' : 'idle';
  const imageInfo = activeIsData ? `${Math.round((activeFile.code.length * 0.75) / 1024)} KB` : '';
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
    <div ref={rootRef} className={`ide${dark ? ' dark' : ''}${full ? ' full' : ''}${showFiles ? ' with-files' : ''}${isWeb ? ' web' : ''}`} data-pane={pane}>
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
                      {l.id === 'web' && l.id !== lang && <span className="ide-new">NEW</span>}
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
                {examples[lang].length > 0 && <li className="ide-menu-h" role="presentation">Single file</li>}
                {examples[lang].map((ex, i) => (
                  <li key={ex.name}>
                    <button type="button" role="menuitem" onClick={() => loadExample(i)}>{ex.name}</button>
                  </li>
                ))}
                <li className="ide-menu-h" role="presentation">{isWeb ? 'Website projects' : 'Multi-file projects'}</li>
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
            {isWeb
              ? p === 'code' ? 'Code' : p === 'output' ? 'Preview' : `Console${consoleLines.length ? ` (${consoleLines.length})` : ''}`
              : p === 'code' ? 'Code' : p === 'input' ? `Input${stdin ? ' •' : ''}` : 'Output'}
            {!isWeb && p === 'output' && result && <i className={`ide-dot ${result.ok ? 'ok' : 'bad'}`} />}
            {isWeb && p === 'input' && webErrors > 0 && <i className="ide-dot bad" />}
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
                {isWeb && <button type="button" onClick={() => uploadRef.current?.click()} title="Upload image" aria-label="Upload image">⇪</button>}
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
                        <i className={`ide-fdot ${fileDot(f, lang)}`} aria-hidden="true" />
                        <span className="ide-fn">{f.name}</span>
                      </button>
                      {f.name === main && isMulti && <em className="ide-main" title={isWeb ? 'The preview opens this page first' : 'The program starts here'}>▶ MAIN</em>}
                      <span className="ide-facts">
                        {f.name !== main && canBeMain(f.name, lang) && (
                          <button type="button" onClick={() => setMain(f.name)} title={isWeb ? `Open ${f.name} first` : `Start the program from ${f.name}`} aria-label={`Set ${f.name} as main`}>▶</button>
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
            {isWeb && (
              <>
                <button type="button" className="ide-newf" onClick={() => uploadRef.current?.click()}>⇪ Upload image</button>
                <input
                  ref={uploadRef}
                  type="file"
                  accept="image/png,image/jpeg,image/gif,image/webp,image/svg+xml"
                  multiple
                  hidden
                  onChange={e => void uploadImages(e.target.files)}
                />
                {uploadNote && <p className="ide-fnote" role="alert">{uploadNote}</p>}
              </>
            )}
            <p className="ide-files-tip">
              {isWeb
                ? 'index.html is your page. Link files with <link href="style.css"> and <script src="script.js">. Show an uploaded picture with <img src="photo.jpg">.'
                : lang === 'java'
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
          {activeIsData ? (
            <div className="ide-imgview">
              {/* eslint-disable-next-line @next/next/no-img-element -- a picture the student uploaded (data: URL) */}
              <img src={code} alt={active} />
              <p><b>{active}</b> · {imageInfo}</p>
              <p>
                Use it in HTML: <code>{`<img src="${active}" alt="">`}</code>{' '}
                <button type="button" className="ide-link" onClick={copy}>{copied ? 'Copied ✓' : 'Copy'}</button>
              </p>
              <p className="dim">or in CSS: <code>{`background-image: url(${active});`}</code></p>
            </div>
          ) : (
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
          )}
        </section>

        {isWeb ? (
          <div className="ide-side">
            <section className="ide-output ide-preview" aria-label="Preview">
              <div className="ide-head">
                <span className="ide-url" title="Page shown in the preview">{previewPage}</span>
                <span className="ide-pctl">
                  <label className="ide-tog" title="Update the preview as you type">
                    <input type="checkbox" checked={auto} onChange={e => setAuto(e.target.checked)} />
                    <i aria-hidden="true" /> Auto
                  </label>
                  <button type="button" className="ide-mini" onClick={refreshPreview} title="Reload the preview" aria-label="Reload the preview">⟳</button>
                  <button type="button" className="ide-mini" onClick={openInNewTab} title="Open the page full size in a new tab">↗ <span className="ide-hide-sm">New tab</span></button>
                </span>
              </div>
              <iframe key={previewKey} ref={frameRef} title="Website preview" sandbox={PREVIEW_SANDBOX} srcDoc={previewDoc} />
            </section>
            <section className="ide-input ide-console" aria-label="Console" aria-live="polite">
              <div className="ide-head">
                Console
                <span className="ide-pctl">
                  {webErrors > 0 && <span className="ide-status bad">{webErrors} error{webErrors === 1 ? '' : 's'}</span>}
                  {consoleLines.length > 0 && <button type="button" className="ide-link" onClick={() => setConsoleLines([])}>Clear</button>}
                </span>
              </div>
              <pre>
                {consoleLines.length
                  ? consoleLines.map((l, i) => <span key={i} className={`ide-cl ${l.level}`}>{l.level === 'error' ? '⚠ ' : l.level === 'warn' ? '△ ' : ''}{l.text}{'\n'}</span>)
                  : <span className="ide-cl dim">console.log messages and errors from your page show here.</span>}
              </pre>
            </section>
          </div>
        ) : (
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
        )}
      </div>

      {/* Status bar */}
      <div className="ide-foot">
        <span className={`ide-state ${statusTone}`}>● {statusText}</span>
        <span>{isWeb ? 'Web' : language.label}{isMulti ? ` · ${fileCount}` : ''}</span>
        {result?.time && <span>⏱ {result.time}s</span>}
        {result?.memory ? <span className="ide-hide-sm">{Math.round(result.memory / 1024)} MB</span> : null}
        <span className="ide-grow" />
        {isMulti && !isWeb && <span className="ide-hide-sm">▶ {main} runs first</span>}
        {isMulti && <button type="button" className="ide-link ide-sm-only" onClick={download}>⬇ .zip</button>}
        {isWeb && <button type="button" className="ide-link ide-sm-only" onClick={openInNewTab}>↗ Full page</button>}
        {saveFailed ? (
          <span className="ide-savewarn" role="status">⚠ Too large to save in this browser. Download the .zip to keep your work.</span>
        ) : (
          <span className="ide-hide-sm">{isWeb ? 'Runs in your browser · ' : ''}Saved in this browser</span>
        )}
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
