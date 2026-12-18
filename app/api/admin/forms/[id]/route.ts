import { NextResponse } from 'next/server';
import { readJson, withAdmin } from '@/lib/server/admin-api';
import { deleteForm, getForm, updateForm, validateForm } from '@/lib/server/forms-store';

export const runtime = 'nodejs';
type Ctx = { params: Promise<{ id: string }> };
const missing = () => NextResponse.json({ message: 'Form not found.' }, { status: 404 });

export async function PATCH(req: Request, ctx: Ctx) {
  return withAdmin(req, async admin => {
    const form = getForm(Number((await ctx.params).id));
    if (!form) return missing();
    const { value, errors } = validateForm((await readJson(req)) ?? {}, form.id);
    if (!value) return NextResponse.json({ message: 'Please fix the marked fields.', errors }, { status: 400 });
    return NextResponse.json({ form: updateForm(form.id, value, admin.email) });
  });
}

export async function DELETE(req: Request, ctx: Ctx) {
  return withAdmin(req, async admin => {
    const form = getForm(Number((await ctx.params).id));
    if (!form) return missing();
    if (!deleteForm(form, admin.email)) return NextResponse.json({ message: 'This form has responses, so it can’t be deleted. Close it instead.' }, { status: 409 });
    return NextResponse.json({ ok: true });
  });
}
