import { NextResponse } from 'next/server';
import { withAdmin } from '@/lib/server/admin-api';
import { getById } from '@/lib/server/certificates-store';
import { claimEmail, emailFailed, emailSent } from '@/lib/server/mail-queue';
import { sendCertificateEmail } from '@/lib/server/certificate-mail';
import { mailerConfigured } from '@/lib/mailer';

export const runtime = 'nodejs';

/** Emails the certificate PDF to the student's saved email address. */
export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  return withAdmin(req, async admin => {
    if (!mailerConfigured()) return NextResponse.json({ message: 'Email isn’t set up on the server yet.' }, { status: 503 });
    const row = getById(Number((await ctx.params).id));
    if (!row) return NextResponse.json({ message: 'Certificate not found.' }, { status: 404 });
    if (row.status === 'revoked') return NextResponse.json({ message: 'This certificate is revoked.' }, { status: 409 });
    if (!row.email) return NextResponse.json({ message: 'Add the student’s email first, then save.' }, { status: 400 });
    if (!claimEmail(row.id)) return NextResponse.json({ message: 'This certificate is being emailed right now.' }, { status: 409 });
    try {
      await sendCertificateEmail(row);
    } catch (error) {
      console.error('Certificate email failed', error);
      emailFailed(row.id);
      return NextResponse.json({ message: 'The email could not be sent. Please try again later.' }, { status: 502 });
    }
    emailSent(row.id, row.certId, row.email, admin.email);
    return NextResponse.json({ certificate: getById(row.id) });
  });
}
