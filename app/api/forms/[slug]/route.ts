import { NextResponse } from 'next/server';
import { sameOrigin } from '@/lib/server/admin-api';
import { closedReason, getFormBySlug, submit } from '@/lib/server/forms-store';
import { clientKey, rateLimit } from '@/lib/rate-limit';

export const runtime = 'nodejs';

/** A student submits a form. No login. */
export async function POST(req: Request, ctx: { params: Promise<{ slug: string }> }) {
  const say = (message: string, status: number, errors?: Record<string, string>) => NextResponse.json({ message, errors }, { status });
  if (!sameOrigin(req)) return say('Blocked request.', 403);
  // A whole classroom shares one internet address, so this only stops automated floods.
  if (!rateLimit(clientKey(req, 'form'), 400, 10 * 60_000)) return say('Too many submissions from this network. Please try again in a few minutes.', 429);
  const slug = (await ctx.params).slug.slice(0, 80);
  const text = await req.text();
  if (text.length > 100_000) return say('Your answers are too long.', 413);
  let body: Record<string, unknown>;
  try {
    body = JSON.parse(text);
    if (!body || typeof body !== 'object') throw new Error('not an object');
  } catch {
    return say('Bad request.', 400);
  }
  // Nothing below waits, so a rush of students can't go over the maximum or repeat an email.
  const form = getFormBySlug(slug);
  if (!form || form.status === 'draft') return say('This form doesn’t exist.', 404);
  const closed = closedReason(form);
  if (closed) return say(closed === 'full' ? 'This form has reached its limit.' : 'This form is closed.', 410);
  // Hidden field that people never see; only bots fill it in.
  if (body.website) return NextResponse.json({ ok: true });
  const answers = body.answers && typeof body.answers === 'object' ? (body.answers as Record<string, unknown>) : {};
  try {
    const r = submit(form, answers, body.consent === true);
    return r.ok ? NextResponse.json({ ok: true }) : say(r.message, 400, r.errors);
  } catch (error) {
    console.error('Form submission failed', error);
    return say('We could not save your details. Please try again.', 500);
  }
}
