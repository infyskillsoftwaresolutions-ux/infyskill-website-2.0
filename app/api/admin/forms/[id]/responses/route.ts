import { NextResponse } from 'next/server';
import { readJson, withAdmin } from '@/lib/server/admin-api';
import { mailerConfigured } from '@/lib/mailer';
import { queueEmails } from '@/lib/server/mail-queue';
import { deleteResponse, editResponse, getForm, issueCertificates, listResponses, setDates, setResponses, unsentFormCount } from '@/lib/server/forms-store';

export const runtime = 'nodejs';

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

/** The fresh list, so the page can show emails going out. */
export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  return withAdmin(req, async () => {
    const form = getForm(Number((await ctx.params).id));
    if (!form) return NextResponse.json({ message: 'Form not found.' }, { status: 404 });
    return NextResponse.json({ responses: listResponses(form), unsent: unsentFormCount(form.id) });
  });
}

/** Everything staff can do with responses: certificates, reject, restore, edit, delete. Answers with the fresh list. */
export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  return withAdmin(req, async admin => {
    const form = getForm(Number((await ctx.params).id));
    if (!form) return NextResponse.json({ message: 'Form not found.' }, { status: 404 });
    const body = (await readJson(req)) ?? {};
    const ids = (Array.isArray(body.ids) ? body.ids : []).filter((x): x is number => Number.isInteger(x)).slice(0, 5000);
    const fail = (message: string, errors?: Record<string, string>) => NextResponse.json({ message, errors }, { status: 400 });
    if (!ids.length) return fail('Select at least one student.');
    let message = '';
    if (body.action === 'certificates') {
      const r = issueCertificates(form, ids, admin.email);
      if (r.error) return fail(r.error);
      message = `${plural(r.issued, 'certificate')} created.${r.skipped ? ` ${r.skipped} skipped (rejected, already done or no name).` : ''}${r.missing ? ` ${r.missing} skipped: programme or dates missing.` : ''}`;
      if (form.autoEmail && r.issued) {
        const queued = queueEmails(r.certIds, admin.email);
        if (queued) message += ` Emailing ${queued === 1 ? 'it' : 'them'} now. You can leave this page.`;
        else if (!mailerConfigured()) message += ' Not emailed: email isn’t set up on the server yet.';
      }
    } else if (body.action === 'dates') {
      const r = setDates(form, ids, String(body.startDate ?? ''), String(body.endDate ?? ''), admin.email);
      if (r.error) return fail(r.error);
      message = `Dates saved for ${plural(r.updated, 'student')}.`;
    } else if (body.action === 'reject' || body.action === 'restore') {
      const n = setResponses(form, ids, body.action === 'reject' ? 'rejected' : 'new', admin.email);
      message = `${plural(n, 'response')} ${body.action === 'reject' ? 'rejected' : 'restored'}.`;
    } else if (body.action === 'edit') {
      const answers = body.answers && typeof body.answers === 'object' ? (body.answers as Record<string, unknown>) : {};
      const r = editResponse(form, ids[0], answers, admin.email);
      if (r.message) return fail(r.message, r.errors);
      message = 'Saved.';
    } else if (body.action === 'delete') {
      if (!deleteResponse(form, ids[0], admin.email)) return fail('This response can’t be deleted because it has a certificate.');
      message = 'Response deleted.';
    } else {
      return fail('Bad request.');
    }
    return NextResponse.json({ message, responses: listResponses(form), unsent: unsentFormCount(form.id) });
  });
}
