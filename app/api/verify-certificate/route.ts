import { NextResponse } from 'next/server';
import { findCertificate } from '@/lib/certificates';
import { clientKey, rateLimit } from '@/lib/rate-limit';

export async function POST(req: Request) {
  if (!rateLimit(clientKey(req, 'verify'), 30, 10 * 60 * 1000)) {
    return NextResponse.json({ message: 'Too many checks. Please try again in a few minutes.' }, { status: 429 });
  }

  try {
    const { certificateId } = await req.json();
    const id = typeof certificateId === 'string' ? certificateId.trim().toUpperCase() : '';
    if (!id || id.length > 64) {
      return NextResponse.json({ message: 'Enter a valid certificate ID.' }, { status: 400 });
    }

    const certificate = await findCertificate(id);
    if (!certificate) return NextResponse.json({ message: 'Certificate not found' }, { status: 404 });
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { status, revokedReason, ...details } = certificate;
    if (status === 'revoked') {
      // Revoked: say so plainly, without the person's details or the staff-only reason.
      return NextResponse.json({ message: 'Certificate revoked', revoked: true, id: details.id }, { status: 410 });
    }
    return NextResponse.json({ certificate: details });
  } catch (error) {
    console.error('Certificate check failed', error);
    return NextResponse.json({ message: 'The verification service is unavailable right now.' }, { status: 502 });
  }
}
