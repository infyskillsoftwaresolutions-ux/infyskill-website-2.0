import { NextResponse } from 'next/server';
import { withAdmin } from '@/lib/server/admin-api';
import { getForm, listResponses, unsentFormCount, unsentFormIds } from '@/lib/server/forms-store';
import { queueEmails } from '@/lib/server/mail-queue';
import { mailerConfigured } from '@/lib/mailer';

export const runtime = 'nodejs';

/** Emails every certificate of this form that hasn't been sent, in the background. Failed ones are tried again. */
export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  return withAdmin(req, async admin => {
    if (!mailerConfigured()) return NextResponse.json({ message: 'Email isn’t set up on the server yet.' }, { status: 503 });
    const form = getForm(Number((await ctx.params).id));
    if (!form) return NextResponse.json({ message: 'Form not found.' }, { status: 404 });
    const queued = queueEmails(unsentFormIds(form.id), admin.email);
    return NextResponse.json({ queued, responses: listResponses(form), unsent: unsentFormCount(form.id) });
  });
}
