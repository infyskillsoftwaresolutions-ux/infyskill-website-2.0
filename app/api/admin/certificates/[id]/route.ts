import { NextResponse } from 'next/server';
import { readJson, withAdmin } from '@/lib/server/admin-api';
import { getByCertId, getById, setStatus, update, validate } from '@/lib/server/certificates-store';

export const runtime = 'nodejs';

type Ctx = { params: Promise<{ id: string }> };

/** Edit a certificate's details. */
export async function PATCH(req: Request, ctx: Ctx) {
  return withAdmin(req, async admin => {
    const id = Number((await ctx.params).id);
    const row = Number.isInteger(id) ? getById(id) : null;
    if (!row) return NextResponse.json({ message: 'Certificate not found.' }, { status: 404 });
    const body = await readJson(req);
    if (!body) return NextResponse.json({ message: 'Invalid request.' }, { status: 400 });
    const { value, errors } = validate(body);
    if (!value) return NextResponse.json({ message: 'Please fix the highlighted fields.', errors }, { status: 400 });
    const other = getByCertId(value.certId);
    if (other && other.id !== id) {
      return NextResponse.json({ message: 'Please fix the highlighted fields.', errors: { certId: 'This ID is already used by another certificate.' } }, { status: 409 });
    }
    return NextResponse.json({ certificate: update(id, value, admin.email) });
  });
}

/** Revoke or restore: { status: 'revoked' | 'valid', reason } */
export async function POST(req: Request, ctx: Ctx) {
  return withAdmin(req, async admin => {
    const id = Number((await ctx.params).id);
    const body = await readJson(req);
    const status = body?.status === 'revoked' ? 'revoked' : body?.status === 'valid' ? 'valid' : null;
    const reason = typeof body?.reason === 'string' ? body.reason.trim() : '';
    if (!status) return NextResponse.json({ message: 'Invalid request.' }, { status: 400 });
    if (status === 'revoked' && reason.length < 3) return NextResponse.json({ message: 'Write a short reason for revoking.' }, { status: 400 });
    const row = setStatus(id, status, reason, admin.email);
    if (!row) return NextResponse.json({ message: 'Certificate not found.' }, { status: 404 });
    return NextResponse.json({ certificate: row });
  });
}
