import { NextResponse } from 'next/server';
import { withAdmin } from '@/lib/server/admin-api';
import { logActivity } from '@/lib/server/db';
import { getById, markEmailed } from '@/lib/server/certificates-store';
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
    try {
      await sendCertificateEmail(row);
    } catch (error) {
      console.error('Certificate email failed', error);
      return NextResponse.json({ message: 'The email could not be sent. Please try again later.' }, { status: 502 });
    }
    markEmailed(row.id);
    logActivity(admin.email, 'emailed', `${row.certId} to ${row.email}`);
    return NextResponse.json({ certificate: getById(row.id) });
  });
}
