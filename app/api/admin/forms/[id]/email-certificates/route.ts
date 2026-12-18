import { NextResponse } from 'next/server';
import { readJson, withAdmin } from '@/lib/server/admin-api';
import { logActivity } from '@/lib/server/db';
import { markEmailed } from '@/lib/server/certificates-store';
import { sendCertificateEmail } from '@/lib/server/certificate-mail';
import { getForm, listResponses, unsentFormCertificates, unsentFormCount } from '@/lib/server/forms-store';
import { mailerConfigured } from '@/lib/mailer';

export const runtime = 'nodejs';
const BATCH = 10;

/** Sends the next few unsent certificates after `after`. The page calls it again until `next` is null. */
export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  return withAdmin(req, async admin => {
    if (!mailerConfigured()) return NextResponse.json({ message: 'Email isn’t set up on the server yet.' }, { status: 503 });
    const form = getForm(Number((await ctx.params).id));
    if (!form) return NextResponse.json({ message: 'Form not found.' }, { status: 404 });
    const batch = unsentFormCertificates(form.id, Number((await readJson(req))?.after) || 0, BATCH);
    const failed: string[] = [];
    for (const c of batch) {
      try {
        await sendCertificateEmail(c);
        markEmailed(c.id);
        logActivity(admin.email, 'emailed', `${c.certId} to ${c.email}`);
      } catch (error) {
        console.error('Form certificate email failed', c.certId, error);
        failed.push(c.certId);
      }
    }
    return NextResponse.json({
      sent: batch.length - failed.length,
      failed,
      next: batch.length === BATCH ? batch[BATCH - 1].id : null,
      responses: listResponses(form),
      unsent: unsentFormCount(form.id),
    });
  });
}
