import { NextResponse } from 'next/server';
import { clientKey, rateLimit } from '@/lib/rate-limit';

const SPREADSHEET_URL = 'https://opensheet.elk.sh/1qBC88TxFjuINhXS14C3_e_3-yvushF0F6dr1lZfuD3s/Sheet1';

type Row = Record<string, string | undefined>;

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

    // Cache the sheet for 5 minutes so every check doesn't download it again.
    const res = await fetch(SPREADSHEET_URL, { next: { revalidate: 300 } });
    if (!res.ok) throw new Error(`Sheet request failed: ${res.status}`);
    const rows: unknown = await res.json();
    if (!Array.isArray(rows)) throw new Error('Unexpected sheet format');

    const match = (rows as Row[]).find(row => row.Certificateid?.trim().toUpperCase() === id);
    if (!match) return NextResponse.json({ message: 'Certificate not found' }, { status: 404 });

    return NextResponse.json({
      certificate: {
        id: match.Certificateid?.trim() ?? id,
        name: match.Name?.trim() ?? '',
        programme: match.Workshopname?.trim() ?? '',
        designation: match.Designation?.trim() ?? '',
        duration: match.Duration?.trim() ?? '',
      },
    });
  } catch (error) {
    console.error('Certificate check failed', error);
    return NextResponse.json({ message: 'The verification service is unavailable right now.' }, { status: 502 });
  }
}
