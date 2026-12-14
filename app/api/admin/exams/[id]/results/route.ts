import { NextResponse } from 'next/server';
import { readJson, withAdmin } from '@/lib/server/admin-api';
import { getExamById, issueFromPlan, planResults } from '@/lib/server/exams-store';

export const runtime = 'nodejs';

/** Checks an InfyTrak results file (save=false), or issues the certificates (save=true). */
export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  return withAdmin(req, async admin => {
    const exam = getExamById(Number((await ctx.params).id));
    if (!exam) return NextResponse.json({ message: 'Exam not found.' }, { status: 404 });
    const body = await readJson(req);
    const text = typeof body?.text === 'string' ? body.text : '';
    if (!text.trim()) return NextResponse.json({ message: 'Choose the results file first.' }, { status: 400 });
    if (text.length > 5_000_000) return NextResponse.json({ message: 'The file is too large (5 MB at most).' }, { status: 413 });
    const { rows, error } = planResults(exam, text);
    if (error) return NextResponse.json({ message: error }, { status: 400 });
    if (body?.save !== true) return NextResponse.json({ rows });
    const examDate = typeof body.examDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(body.examDate) ? body.examDate : '';
    if (!examDate) return NextResponse.json({ message: 'Pick the exam date.' }, { status: 400 });
    const issued = issueFromPlan(exam, rows, examDate, admin.email);
    return NextResponse.json({ issued: issued.length });
  });
}
