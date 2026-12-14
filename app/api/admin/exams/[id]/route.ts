import { NextResponse } from 'next/server';
import { readJson, withAdmin } from '@/lib/server/admin-api';
import { getExamById, updateExam, validateExam } from '@/lib/server/exams-store';

export const runtime = 'nodejs';

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  return withAdmin(req, async admin => {
    const id = Number((await ctx.params).id);
    if (!getExamById(id)) return NextResponse.json({ message: 'Exam not found.' }, { status: 404 });
    const body = await readJson(req);
    if (!body) return NextResponse.json({ message: 'Bad request.' }, { status: 400 });
    const { input, errors } = validateExam(body, id);
    if (!input) return NextResponse.json({ message: 'Please fix the marked fields.', errors }, { status: 400 });
    return NextResponse.json({ exam: updateExam(id, input, admin.email) });
  });
}
