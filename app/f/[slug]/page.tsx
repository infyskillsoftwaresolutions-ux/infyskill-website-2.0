import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import LogoImage from '@/components/LogoImage';
import StudentForm from '@/components/forms/StudentForm';
import { closedReason, getFormBySlug } from '@/lib/server/forms-store';
import { site, whatsappLink } from '@/lib/site';
import '../forms.css';

export const dynamic = 'force-dynamic';
type Props = { params: Promise<{ slug: string }> };

const load = async ({ params }: Props) => {
  const form = getFormBySlug((await params).slug.slice(0, 80));
  return form && form.status !== 'draft' ? form : null;
};

// Forms are shared by link only, so search engines are asked to leave them out.
export async function generateMetadata(props: Props): Promise<Metadata> {
  const form = await load(props);
  return { title: form?.title ?? 'Form', description: form ? `Fill in your details for ${form.title}.` : undefined, robots: { index: false, follow: false } };
}

export default async function FormPage(props: Props) {
  const form = await load(props);
  if (!form) notFound();
  const closed = closedReason(form);
  const { slug, title, description, kind, programme, programmeMode, programmes, college, startDate, endDate, datesMode, questions, consent, thanks } = form;
  return (
    <main className="sf-page">
      {closed ? (
        <div className="sf">
          <div className="sf-logo"><LogoImage height={44} /></div>
          <header className="sf-ban"><h1>{title}</h1></header>
          <div className="sf-done" style={{ paddingTop: 36 }}>
            <h1>{closed === 'full' ? 'This form is full' : 'This form is closed'}</h1>
            <p>It is not accepting details any more.</p>
            <p className="sm">Need help? <a href={whatsappLink(`Hello InfySkill, the form "${title}" is closed and I still need to send my details.`)} target="_blank" rel="noopener noreferrer">Contact InfySkill on WhatsApp</a>.</p>
          </div>
        </div>
      ) : (
        <StudentForm form={{ slug, title, description, kind, programme, programmeMode, programmes, college, startDate, endDate, datesMode, questions, consent, thanks }} />
      )}
      <p className="sf-foot">{site.legalName}</p>
    </main>
  );
}
