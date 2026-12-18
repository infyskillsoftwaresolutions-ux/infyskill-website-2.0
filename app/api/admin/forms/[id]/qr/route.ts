import QRCode from 'qrcode';
import { withAdmin } from '@/lib/server/admin-api';
import { getForm } from '@/lib/server/forms-store';
import { site } from '@/lib/site';

export const runtime = 'nodejs';

/** QR code of the form link, big enough to print or show on a projector. */
export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  return withAdmin(req, async () => {
    const form = getForm(Number((await ctx.params).id));
    if (!form) return new Response('Not found', { status: 404 });
    const png = await QRCode.toBuffer(`${site.url}/f/${form.slug}`, { type: 'png', width: 1000, margin: 2, errorCorrectionLevel: 'M' });
    return new Response(new Uint8Array(png), {
      headers: { 'Content-Type': 'image/png', 'Content-Disposition': `inline; filename="qr-${form.slug}.png"`, 'Cache-Control': 'no-store' },
    });
  });
}
