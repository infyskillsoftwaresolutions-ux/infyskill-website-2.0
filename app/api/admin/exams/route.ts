import { NextResponse } from 'next/server';
import { readJson, withAdmin } from '@/lib/server/admin-api';
import { createExam, listExams, validateExam } from '@/lib/server/exams-store';

export const runtime = 'nodejs';

export async function GET(req: Request) {
  return withAdmin(req, () => NextResponse.json({ exams: listExams() }));
}

export async function POST(req: Request) {
  return withAdmin(req, async admin => {
    const body = await readJson(req);
    if (!body) return NextResponse.json({ message: 'Bad request.' }, { status: 400 });
    const { input, errors } = validateExam(body);
    if (!input) return NextResponse.json({ message: 'Please fix the marked fields.', errors }, { status: 400 });
    return NextResponse.json({ exam: createExam(input, admin.email) });
  });
}
