import { NextResponse } from 'next/server';
import { withAdmin } from '@/lib/server/admin-api';
import { logActivity } from '@/lib/server/db';
import { markEmailed } from '@/lib/server/certificates-store';
import { sendCertificateEmail } from '@/lib/server/certificate-mail';
import { getExamById, unsentCertificates, unsentCount } from '@/lib/server/exams-store';
import { mailerConfigured } from '@/lib/mailer';

export const runtime = 'nodejs';

/** Sends the next few unsent certificates of this exam. The admin page calls it until none are left. */
export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  return withAdmin(req, async admin => {
    if (!mailerConfigured()) return NextResponse.json({ message: 'Email isn’t set up on the server yet.' }, { status: 503 });
    const exam = getExamById(Number((await ctx.params).id));
    if (!exam) return NextResponse.json({ message: 'Exam not found.' }, { status: 404 });
    let sent = 0;
    const failed: string[] = [];
    for (const c of unsentCertificates(exam.id, 10)) {
      try {
        await sendCertificateEmail(c);
        markEmailed(c.id);
        logActivity(admin.email, 'emailed', `${c.certId} to ${c.email}`);
        sent++;
      } catch (error) {
        console.error('Exam certificate email failed', c.certId, error);
        failed.push(c.certId);
      }
    }
    return NextResponse.json({ sent, failed, remaining: unsentCount(exam.id) });
  });
}
