import { NextResponse } from 'next/server';
import { findLanguage } from '@/lib/languages';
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

  let body: { language?: string; source?: string; stdin?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ message: 'Invalid request.' }, { status: 400 });
  }

  const language = findLanguage(String(body.language ?? ''));
  const source = typeof body.source === 'string' ? body.source : '';
  const stdin = typeof body.stdin === 'string' ? body.stdin : '';
  if (!language) return NextResponse.json({ message: 'Choose a language.' }, { status: 400 });
  if (!source.trim()) return NextResponse.json({ message: 'Write some code first.' }, { status: 400 });
  if (source.length > MAX_SOURCE || stdin.length > MAX_STDIN) {
    return NextResponse.json({ message: 'Your code or input is too long.' }, { status: 413 });
  }

  try {
    const res = await fetch(`${JUDGE0_URL}/submissions?base64_encoded=false&wait=true`, {
      method: 'POST',
      headers: judge0Headers(),
      body: JSON.stringify({
        language_id: language.judge0,
        source_code: source,
        stdin,
        cpu_time_limit: 5,
        wall_time_limit: 10,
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
