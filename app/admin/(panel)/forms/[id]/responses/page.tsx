import { notFound } from 'next/navigation';
import FormResponses from '@/components/admin/FormResponses';
import { requireAdminPage } from '@/lib/server/auth';
import { getForm, listResponses, unsentFormCount } from '@/lib/server/forms-store';
import { mailerConfigured } from '@/lib/mailer';
import { site } from '@/lib/site';
import '../../../../../f/forms.css';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Responses' };

export default async function ResponsesPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdminPage();
  const form = getForm(Number((await params).id));
  if (!form) notFound();
  const { id, title, slug, kind, questions, programmeMode, programmes, datesMode } = form;
  return <FormResponses form={{ id, title, slug, kind, questions, programmeMode, programmes, datesMode }} initial={listResponses(form)} unsent={unsentFormCount(id)} mailReady={mailerConfigured()} siteUrl={site.url} />;
}
