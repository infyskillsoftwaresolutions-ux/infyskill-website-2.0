import FormBuilder from '@/components/admin/FormBuilder';
import { requireAdminPage } from '@/lib/server/auth';
import { site } from '@/lib/site';
import '../../../../f/forms.css';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Create a form' };

export default async function NewFormPage() {
  await requireAdminPage();
  return <FormBuilder form={null} responses={0} siteUrl={site.url} />;
}
