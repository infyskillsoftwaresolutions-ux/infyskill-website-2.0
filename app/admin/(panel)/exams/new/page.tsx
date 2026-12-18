import ExamEditor from '@/components/admin/ExamEditor';
import { requireAdminPage } from '@/lib/server/auth';
import { CATEGORIES } from '@/lib/server/exams-store';
import { payMode } from '@/lib/server/razorpay';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Add exam' };

export default async function NewExamPage() {
  await requireAdminPage();
  return <ExamEditor exam={null} categories={CATEGORIES} payMode={payMode()} />;
}
