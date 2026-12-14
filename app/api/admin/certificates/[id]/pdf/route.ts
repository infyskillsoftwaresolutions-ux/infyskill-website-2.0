import { NextResponse } from 'next/server';
import { withAdmin } from '@/lib/server/admin-api';
import { getById } from '@/lib/server/certificates-store';
import { certificateFileName, renderCertificatePdf } from '@/lib/server/certificate-pdf';

export const runtime = 'nodejs';

/** The certificate as a PDF, for staff to download or preview. */
export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  return withAdmin(req, async () => {
    const row = getById(Number((await ctx.params).id));
    if (!row) return NextResponse.json({ message: 'Certificate not found.' }, { status: 404 });
    if (row.status === 'revoked') return NextResponse.json({ message: 'This certificate is revoked.' }, { status: 409 });
    const pdf = await renderCertificatePdf(row);
    const inline = new URL(req.url).searchParams.has('view');
    return new Response(Buffer.from(pdf), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `${inline ? 'inline' : 'attachment'}; filename="${certificateFileName(row)}"`,
        'Cache-Control': 'no-store',
      },
    });
  });
}
