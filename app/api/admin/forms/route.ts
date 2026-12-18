import { NextResponse } from 'next/server';
import { readJson, withAdmin } from '@/lib/server/admin-api';
import { createForm, slugTaken, validateForm } from '@/lib/server/forms-store';
import { slugify } from '@/lib/forms';

export const runtime = 'nodejs';

/** Is this link name free? */
export async function GET(req: Request) {
  return withAdmin(req, () => {
    const p = new URL(req.url).searchParams;
    const slug = slugify(p.get('slug') ?? '');
    return NextResponse.json({ slug, free: slug.length >= 3 && !slugTaken(slug, Number(p.get('id')) || 0) });
  });
}

export async function POST(req: Request) {
  return withAdmin(req, async admin => {
    const { value, errors } = validateForm((await readJson(req)) ?? {});
    if (!value) return NextResponse.json({ message: 'Please fix the marked fields.', errors }, { status: 400 });
    return NextResponse.json({ form: createForm(value, admin.email) });
  });
}
