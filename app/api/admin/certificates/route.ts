import { NextResponse } from 'next/server';
import { readJson, withAdmin } from '@/lib/server/admin-api';
import { logActivity } from '@/lib/server/db';
import { create, getByCertId, list, suggestId, toType, validate } from '@/lib/server/certificates-store';

export const runtime = 'nodejs';

export async function GET(req: Request) {
  return withAdmin(req, () => {
    const p = new URL(req.url).searchParams;
    if (p.has('suggest')) return NextResponse.json({ id: suggestId(toType(p.get('suggest')) || 'internship') });
    return NextResponse.json(
      list({
        q: p.get('q') ?? '',
        type: p.get('type') ?? '',
        status: p.get('status') ?? '',
        year: p.get('year') ?? '',
        page: Number(p.get('page')) || 1,
        pageSize: Number(p.get('size')) || 25,
      }),
    );
  });
}

export async function POST(req: Request) {
  return withAdmin(req, async admin => {
    const body = await readJson(req);
    if (!body) return NextResponse.json({ message: 'Invalid request.' }, { status: 400 });
    const { value, errors } = validate(body);
    if (!value) return NextResponse.json({ message: 'Please fix the highlighted fields.', errors }, { status: 400 });
    if (getByCertId(value.certId)) {
      return NextResponse.json({ message: 'Please fix the highlighted fields.', errors: { certId: 'This ID is already used by another certificate.' } }, { status: 409 });
    }
    const row = create(value, admin.email);
    logActivity(admin.email, 'added', `${row.certId} · ${row.name}`);
    return NextResponse.json({ certificate: row }, { status: 201 });
  });
}
