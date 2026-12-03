import { NextResponse } from 'next/server';
import { findLanguage } from '@/lib/languages';
import { buildScripts, canBeMain, checkFileName, MAX_FILES, MAX_PROJECT_SIZE } from '@/lib/projects';
import { makeZip } from '@/lib/zip';
import { clientKey, rateLimit } from '@/lib/rate-limit';

export const runtime = 'nodejs';

// Code runs on a Judge0 server, never on this website's server.
// JUDGE0_URL defaults to the free public instance (fine for testing, not guaranteed for heavy use).
// For production, point it at a self-hosted Judge0 or a paid plan and set JUDGE0_API_KEY.
const JUDGE0_URL = (process.env.JUDGE0_URL || 'https://ce.judge0.com').replace(/\/$/, '');

const MAX_SOURCE = 20_000;
const MAX_STDIN = 5_000;
const MAX_OUTPUT = 20_000;

function judge0Headers(): Record<string, string> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  const key = process.env.JUDGE0_API_KEY;
  if (key) {
    if (JUDGE0_URL.includes('rapidapi.com')) {
      headers['X-RapidAPI-Key'] = key;
      headers['X-RapidAPI-Host'] = new URL(JUDGE0_URL).host;
    } else {
      headers['X-Auth-Token'] = key;
    }
  }
  return headers;
}

const trim = (value: unknown) => (typeof value === 'string' ? value.slice(0, MAX_OUTPUT) : '');

export async function POST(req: Request) {
  if (!rateLimit(clientKey(req, 'run'), 30, 10 * 60 * 1000)) {
    return NextResponse.json({ message: 'You have run code many times in a short while. Please wait a few minutes.' }, { status: 429 });
  }

  let body: { language?: string; source?: string; stdin?: string; files?: unknown; main?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ message: 'Invalid request.' }, { status: 400 });
  }

  const language = findLanguage(String(body.language ?? ''));
  const source = typeof body.source === 'string' ? body.source : '';
  const stdin = typeof body.stdin === 'string' ? body.stdin : '';
  if (!language || language.id === 'web') return NextResponse.json({ message: 'Choose a language.' }, { status: 400 });
  if (stdin.length > MAX_STDIN) return NextResponse.json({ message: 'Your input is too long.' }, { status: 413 });

  // Several files: send them as a zip with build/run scripts (Judge0 "multi-file program", id 89).
  let submission: Record<string, unknown>;
  if (Array.isArray(body.files)) {
    const files = body.files
      .filter((x): x is { name: string; code: string } => !!x && typeof x.name === 'string' && typeof x.code === 'string')
      .slice(0, MAX_FILES + 1);
    const main = String(body.main ?? '');
    if (!files.length) return NextResponse.json({ message: 'Add at least one file.' }, { status: 400 });
    if (files.length > MAX_FILES) return NextResponse.json({ message: `A project can have up to ${MAX_FILES} files.` }, { status: 413 });
    if (files.reduce((n, x) => n + x.code.length, 0) > MAX_PROJECT_SIZE) {
      return NextResponse.json({ message: 'Your project is too large to run.' }, { status: 413 });
    }
    for (let i = 0; i < files.length; i++) {
      const problem = checkFileName(files[i].name, language.id, files.slice(0, i).map(x => x.name));
      if (problem) return NextResponse.json({ message: `${files[i].name}: ${problem}` }, { status: 400 });
    }
    if (!files.some(x => x.name === main) || !canBeMain(main, language.id)) {
      return NextResponse.json({ message: 'Choose a MAIN file to start the program.' }, { status: 400 });
    }
    if (!files.some(x => x.code.trim())) return NextResponse.json({ message: 'Write some code first.' }, { status: 400 });
    const scripts = buildScripts(language.id, main);
    const zip = makeZip([
      ...files.map(x => ({ name: x.name, content: x.code })),
      { name: 'compile', content: scripts.compile, executable: true },
      { name: 'run', content: scripts.run, executable: true },
    ]);
    submission = { language_id: 89, additional_files: Buffer.from(zip).toString('base64') };
  } else {
    if (!source.trim()) return NextResponse.json({ message: 'Write some code first.' }, { status: 400 });
    if (source.length > MAX_SOURCE) return NextResponse.json({ message: 'Your code is too long.' }, { status: 413 });
    submission = { language_id: language.judge0, source_code: source };
  }
  const multi = submission.language_id === 89;

  try {
    const res = await fetch(`${JUDGE0_URL}/submissions?base64_encoded=false&wait=true`, {
      method: 'POST',
      headers: judge0Headers(),
      body: JSON.stringify({
        ...submission,
        stdin,
        // A multi-file project is compiled and run in one go, so it gets more time.
        cpu_time_limit: multi ? 10 : 5,
        wall_time_limit: multi ? 20 : 10,
        memory_limit: 256000,
      }),
      signal: AbortSignal.timeout(25_000),
    });
    if (res.status === 429) {
      return NextResponse.json({ message: 'The code runner is busy right now. Please try again in a minute.' }, { status: 503 });
    }
    if (!res.ok) throw new Error(`Judge0 responded ${res.status}`);
    const data = await res.json();
    return NextResponse.json({
      status: data?.status?.description ?? 'Unknown',
      ok: data?.status?.id === 3,
      stdout: trim(data?.stdout),
      stderr: trim(data?.stderr),
      compileOutput: trim(data?.compile_output),
      message: trim(data?.message),
      time: data?.time ?? null,
      memory: data?.memory ?? null,
    });
  } catch (error) {
    console.error('Code run failed', error);
    return NextResponse.json({ message: 'We could not run your code right now. Please try again shortly.' }, { status: 502 });
  }
}
