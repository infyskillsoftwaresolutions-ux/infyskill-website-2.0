import type { Metadata } from 'next';
import Link from 'next/link';
import { Faq, Page, SectionHead } from '@/components/blocks';
import EnquiryForm from '@/components/EnquiryForm';
import { site, whatsappLink } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Contact us & book a demo',
  description: 'Talk to InfySkill about campus programmes, CRT, FDPs, workshops, InfyTrak, InfyQuiz, courses, projects or internships.',
};

const faqs: [string, string][] = [
  ['How do I join a course?', 'Explore the Courses page and use the enquiry link for your chosen course. Our team can confirm fees, schedules, language and registration details.'],
  ['Where do I apply for an internship?', `Visit the Internships page to review roles and required skills, then send your resume and the role name to ${site.email}.`],
  ['Can I get help with my academic project?', 'Yes. Share your department, project idea, current progress and deadline, and our team will discuss the scope and guidance you need.'],
  ['How do I check a certificate?', 'Use Verify Certificate and enter the ID exactly as printed. If no record appears, email our team with the certificate details.'],
];

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ topic?: string }> }) {
  const { topic } = await searchParams;
  return (
    <Page>
      <section className="is-phero">
        <div className="is-wrap is-phero-grid" style={{ alignItems: 'start' }}>
          <div>
            <span className="is-eyebrow">Contact us</span>
            <h1 className="is-h1">Let&apos;s plan your <em>next step.</em></h1>
            <p className="is-lead">Whether you run a placement cell or you&apos;re choosing your first course, tell us what you need and we&apos;ll get back to you.</p>
            <div className="is-steps">
              <a className="is-step" href={`mailto:${site.email}`}>
                <span className="n" aria-hidden="true">@</span>
                <div><h2>Email</h2><p>{site.email}</p></div>
              </a>
              <div className="is-step">
                <span className="n" aria-hidden="true">☎</span>
                <div>
                  <h2>Call</h2>
                  <p>
                    {site.phones.map((p, i) => (
                      <span key={p}>{i > 0 && ' · '}<a href={`tel:${p.replace(/\s/g, '')}`}>{p}</a></span>
                    ))}
                  </p>
                </div>
              </div>
              <a className="is-step" href={whatsappLink('Hello InfySkill Team, I have an enquiry.')} target="_blank" rel="noopener noreferrer">
                <span className="n" aria-hidden="true">✆</span>
                <div><h2>WhatsApp</h2><p>Chat with our team</p></div>
              </a>
              <a className="is-step" href={site.mapsUrl} target="_blank" rel="noopener noreferrer">
                <span className="n" aria-hidden="true">⌖</span>
                <div><h2>Visit</h2><p>{site.address.street}, {site.address.locality} {site.address.postalCode} · please call before visiting</p></div>
              </a>
            </div>
          </div>
          <EnquiryForm defaultTopic={topic} />
        </div>
      </section>

      <section className="is-section soft">
        <div className="is-wrap">
          <SectionHead center eyebrow="Questions" title="Common questions" />
          <Faq items={faqs} />
          <p className="is-note" style={{ textAlign: 'center', marginTop: 28 }}>
            Looking for a role? See <Link className="is-link" href="/internships">internships</Link> and <Link className="is-link" href="/careers">careers</Link>.
          </p>
        </div>
      </section>
    </Page>
  );
}
