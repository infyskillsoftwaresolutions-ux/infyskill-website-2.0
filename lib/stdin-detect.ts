// Finds where a program reads keyboard input, so the Code Editor can ask for the values
// before running (the code runner needs all input up front; it cannot pause and wait).

import type { LanguageId } from './languages';

export type InputField = {
  /** Label shown to the student, e.g. "enter any number". */
  label: string;
  /** Exact prompt text the program prints (used to show typed values in the output). */
  prompt: string | null;
  /** Placeholder hint, e.g. "e.g. 10 20" when one line holds several values. */
  hint: string;
  line: number;
};


function unescape(s: string) {
  return s.replace(/\\n/g, '\n').replace(/\\t/g, '\t').replace(/\\(["'\\])/g, '$1');
}

/** Blank out comments while keeping line numbers and string contents intact. */
function stripComments(code: string, lang: LanguageId) {
  let out = '';
  let i = 0;
  let quote: string | null = null;
  const hash = lang === 'python';
  while (i < code.length) {
    const c = code[i];
    const n = code[i + 1];
    if (quote) {
      out += c;
      if (c === '\\') { out += n ?? ''; i += 2; continue; }
      if (c === quote || c === '\n') quote = null;
      i++;
      continue;
    }
    if (c === '"' || c === "'" || (c === '`' && lang === 'javascript')) { quote = c; out += c; i++; continue; }
    if ((hash && c === '#') || (!hash && c === '/' && n === '/')) {
      while (i < code.length && code[i] !== '\n') i++;
      continue;
    }
    if (!hash && c === '/' && n === '*') {
      i += 2;
      while (i < code.length && !(code[i] === '*' && code[i + 1] === '/')) { if (code[i] === '\n') out += '\n'; i++; }
      i += 2;
      continue;
    }
    out += c;
    i++;
  }
  return out;
}

/** Same text with the inside of every string literal replaced by spaces (so code-like text in strings is ignored). */
function maskStrings(code: string) {
  return code.replace(/"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`/g, m => m[0] + ' '.repeat(m.length - 2) + m[m.length - 1]);
}

function tidy(label: string) {
  return label.replace(/\s+/g, ' ').replace(/[\s:=>\-–?]+$/, '').trim();
}

const READS: Record<Exclude<LanguageId, 'web'>, RegExp> = {
  python: /\binput\s*\(|\bsys\.stdin\b/g,
  java: /\.(?:nextInt|nextLine|next|nextDouble|nextFloat|nextLong|nextBoolean|nextShort|nextByte|readLine)\s*\(\s*\)/g,
  c: /\b(?:scanf|gets|getchar)\s*\(|\bfgets\s*\([^;]*\bstdin\b/g,
  cpp: /\bcin\s*>>[^;]*|\bgetline\s*\(\s*cin\b|\bscanf\s*\(/g,
  javascript: /readFileSync\s*\(\s*(?:0|["']\/dev\/stdin["'])|process\.stdin|require\(\s*["']readline["']\s*\)|\bprompt\s*\(/g,
};

const PRINTS: Record<Exclude<LanguageId, 'web'>, RegExp> = {
  python: /\bprint\s*\(\s*f?(?:"((?:[^"\\\n]|\\.)*)"|'((?:[^'\\\n]|\\.)*)')/g,
  java: /System\.out\.print(?:ln|f)?\s*\(\s*"((?:[^"\\]|\\.)*)"/g,
  c: /\b(?:printf|puts)\s*\(\s*"((?:[^"\\]|\\.)*)"/g,
  cpp: /\bcout\s*<<\s*"((?:[^"\\]|\\.)*)"|\bprintf\s*\(\s*"((?:[^"\\]|\\.)*)"/g,
  javascript: /console\.log\s*\(\s*["'`]([^"'`]*)["'`]/g,
};

const PY_PROMPT = /^input\s*\(\s*f?(?:"((?:[^"\\\n]|\\.)*)"|'((?:[^'\\\n]|\\.)*)')/;
const MANY = (n: number) => `${n} values, e.g. 10 20 (separate with spaces)`;

export function detectInputs(code: string, lang: LanguageId): InputField[] {
  if (lang === 'web') return []; // web pages read input from the page itself
  const clean = stripComments(code, lang);
  const masked = maskStrings(clean);
  const lineOf = (pos: number) => clean.slice(0, pos).split('\n').length;
  const lineAt = (pos: number) => {
    const start = masked.lastIndexOf('\n', pos) + 1;
    const stop = masked.indexOf('\n', pos);
    return masked.slice(start, stop < 0 ? undefined : stop);
  };

  // Where questions are printed (found on masked text, read from clean text at the same offsets).
  const prints: { at: number; text: string }[] = [];
  for (const m of masked.matchAll(new RegExp(PRINTS[lang].source, 'g'))) {
    const real = clean.slice(m.index, m.index + m[0].length).match(new RegExp(PRINTS[lang].source));
    const text = real ? (real[1] ?? real[2] ?? '') : '';
    if (text.trim()) prints.push({ at: m.index, text: unescape(text) });
  }

  const fields: InputField[] = [];
  let lastEnd = 0;
  for (const m of masked.matchAll(new RegExp(READS[lang].source, 'g'))) {
    const at = m.index;
    const end = at + m[0].length;
    const realCall = clean.slice(at, end + 200);
    let prompt: string | null = null;
    let hint = '';

    if (lang === 'python' && m[0].startsWith('input')) {
      const s = realCall.match(PY_PROMPT);
      if (s && (s[1] ?? s[2])) prompt = unescape(s[1] ?? s[2]);
      if (/input\s*\([^)]*\)\s*\.split\s*\(|map\s*\(\s*\w+\s*,\s*input/.test(lineAt(at))) hint = 'e.g. 10 20 (separate with spaces)';
    } else if (lang === 'python') {
      hint = 'One value per line';
    }
    if (lang === 'c' && m[0].startsWith('scanf')) {
      const fmt = realCall.match(/^scanf\s*\(\s*"((?:[^"\\]|\\.)*)"/);
      const n = fmt ? (fmt[1].match(/%(?!%)\*?\d*l{0,2}[diufFeEgGxXoscpn[]/g) || []).length : 1;
      if (n > 1) hint = MANY(n);
    }
    if (lang === 'cpp' && m[0].startsWith('cin')) {
      const n = (m[0].match(/>>/g) || []).length;
      if (n > 1) hint = MANY(n);
    }
    if (lang === 'javascript') {
      const s = realCall.match(/^prompt\s*\(\s*["'`]([^"'`]*)/);
      if (s) prompt = s[1];
      hint = 'One value per line';
    }

    // Otherwise use the last question printed since the previous read.
    if (!prompt) {
      const q = prints.filter(p => p.at >= lastEnd && p.at < at).pop();
      if (q) prompt = q.text;
    }
    fields.push({ label: tidy(prompt ?? ''), prompt, hint, line: lineOf(at) });
    lastEnd = end;
    if (lang === 'javascript') break; // one stdin read covers all values
  }

  return fields.map((f, i) => ({ ...f, label: f.label || `Value ${i + 1}` }));
}

/** True when the runner's error means the program wanted input that was not given. */
export function isMissingInputError(text: string) {
  return /EOFError|NoSuchElementException|EOF when reading a line/.test(text);
}

export type OutSegment = { text: string; typed?: boolean };

/**
 * Put the typed values back into the output after each question, like a terminal shows them.
 * Only inserts where the question text is actually found, in order; otherwise output is unchanged.
 */
export function echoInputs(stdout: string, fields: InputField[], stdin: string): OutSegment[] {
  const values = stdin.split('\n');
  const segs: OutSegment[] = [];
  let cursor = 0;
  fields.forEach((f, i) => {
    const value = values[i];
    if (!f.prompt || value === undefined || value === '') return;
    const at = stdout.indexOf(f.prompt, cursor);
    if (at < 0) return;
    const end = at + f.prompt.length;
    segs.push({ text: stdout.slice(cursor, end) });
    const needsSpace = !/[\s]$/.test(f.prompt);
    segs.push({ text: (needsSpace ? ' ' : '') + value, typed: true });
    if (stdout[end] !== '\n') segs.push({ text: '\n' });
    cursor = end;
  });
  segs.push({ text: stdout.slice(cursor) });
  return segs.filter(s => s.text);
}
