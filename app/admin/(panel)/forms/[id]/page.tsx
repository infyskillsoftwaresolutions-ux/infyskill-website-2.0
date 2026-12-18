import { notFound } from 'next/navigation';
import FormBuilder from '@/components/admin/FormBuilder';
import { requireAdminPage } from '@/lib/server/auth';
import { getForm, listResponses } from '@/lib/server/forms-store';
import { site } from '@/lib/site';
import '../../../../f/forms.css';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Edit form' };

export default async function EditFormPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdminPage();
  const form = getForm(Number((await params).id));
  if (!form) notFound();
  return <FormBuilder key={form.id} form={form} responses={listResponses(form).length} siteUrl={site.url} />;
}
