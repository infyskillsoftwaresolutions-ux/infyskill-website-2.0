import type { Metadata } from 'next';
import Link from 'next/link';
import { CtaBand, Faq, Page, PageHero, SectionHead } from '@/components/blocks';
import EnquiryForm from '@/components/EnquiryForm';
import { site } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Internships for students',
  description:
    'Internships for selected InfySkill students at InfySkill Software Solutions: 2 to 6 months, free and paid options, with an internship certificate, in development, AI/ML, marketing, business development and HR.',
};

const roles = [
  { code: '</>', area: 'Technology', title: 'Frontend Developer Intern', text: 'Build responsive pages and reusable UI components, and test them on phones and laptops.', skills: ['HTML & CSS', 'JavaScript', 'Responsive design', 'Git basics'] },
  { code: '{ }', area: 'Technology', title: 'Full Stack Developer Intern', text: 'Connect interfaces, APIs and databases to build complete web applications.', skills: ['React basics', 'Node.js & Express', 'SQL or MongoDB', 'Git basics'] },
  { code: 'AI', area: 'Data & AI', title: 'AI/ML Intern', text: 'Clean datasets, build baseline models and explain what the results mean.', skills: ['Python', 'Pandas & NumPy', 'Basic statistics', 'ML concepts'] },
  { code: '↗', area: 'Marketing', title: 'Digital Marketing Intern', text: 'Plan social media content, research keywords and track campaign results.', skills: ['Clear writing', 'Social media', 'Basic SEO', 'Canva'] },
  { code: 'BD', area: 'Business', title: 'Business Development Intern', text: 'Research prospects, support outreach and keep lead records organised.', skills: ['Communication', 'Research', 'Spreadsheets', 'Follow-up'] },
  { code: 'HR', area: 'People', title: 'HR Intern', text: 'Support sourcing, interview scheduling and onboarding records.', skills: ['Communication', 'Attention to detail', 'Spreadsheets', 'Confidentiality'] },
];

const faqs: [string, string][] = [
  ['Who can get an internship?', 'Internships are offered to selected and interested InfySkill students, based on their course performance, skills and the roles open at that time.'],
  ['How long is an internship?', 'Between 2 and 6 months, depending on the role and the time you can commit.'],
  ['Is it free or paid?', 'Both options are available. Stipend, duration and work mode are confirmed during selection.'],
  ['Will I get a certificate?', 'Yes. Every intern who completes the internship receives an internship certificate from InfySkill.'],
  ['Where will I work?', 'With the team at InfySkill Software Solutions on real projects. Strong interns may also be considered for roles such as support engineers.'],
];

export default function InternshipsPage() {
  return (
    <Page>
      <PageHero
        crumb={['For students', '/students']}
        eyebrow="Internships"
        title={<>Real work. <em>Real experience.</em></>}
        lead={<>Selected students intern with <a href="https://infyskill.com" target="_blank" rel="noopener noreferrer">InfySkill Software Solutions</a> on live projects, the experience that makes a resume stand out.</>}
        image="/images/image02.jpg"
        imageAlt="InfySkill interns and team members with their ID cards"
        imagePosition="center 35%"
        actions={
          <>
            <Link className="is-btn is-btn-blue" href="#apply">Apply for an internship →</Link>
            <Link className="is-btn is-btn-line" href="#roles">See roles</Link>
          </>
        }
      >
        <div className="is-pills">
          <span>2–6 months</span>
          <span>Free & paid options</span>
          <span>Live projects</span>
          <span>Internship certificate</span>
        </div>
      </PageHero>

      <section className="is-section soft" id="roles">
        <div className="is-wrap">
          <SectionHead center eyebrow="Internship roles" title={<>Find the role that <em>fits you.</em></>} sub="Every intern gets an internship certificate on completion. Openings change through the year; apply for the role you are most interested in and we will tell you what is available." />
          <div className="is-grid-3">
            {roles.map(r => (
              <div className="is-card" key={r.title}>
                <div className="num" aria-hidden="true">{r.code}</div>
                <small style={{ color: 'var(--is-blue-ink)', fontWeight: 700, textTransform: 'uppercase', fontSize: 12 }}>{r.area}</small>
                <h3>{r.title}</h3>
                <p>{r.text}</p>
                <div className="is-pills" style={{ marginTop: 14 }}>
                  {r.skills.map(s => <span key={s}>{s}</span>)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="is-section" id="apply">
        <div className="is-wrap is-split" style={{ alignItems: 'start' }}>
          <div>
            <span className="is-eyebrow">How to apply</span>
            <h2 className="is-h2" style={{ marginTop: 16 }}>Three simple <em>steps.</em></h2>
            <div className="is-steps">
              {[
                ['Send your details', 'Fill the form with the role you want, or email your resume.'],
                ['Short discussion', 'We check your skills, availability and interest.'],
                ['Start interning', 'Work on live projects and earn your internship certificate.'],
              ].map(([title, text], i) => (
                <div className="is-step" key={title}>
                  <span className="n">{i + 1}</span>
                  <div><h3>{title}</h3><p>{text}</p></div>
                </div>
              ))}
            </div>
            <p style={{ marginTop: 20, color: 'var(--is-muted, #64748b)' }}>
              Prefer email? Send your resume to <a href={`mailto:${site.email}?subject=Internship%20application`}><b>{site.email}</b></a> with the role name in the subject.
            </p>
          </div>
          <EnquiryForm defaultTopic="Internships" />
        </div>
      </section>

      <section className="is-section soft">
        <div className="is-wrap">
          <SectionHead center eyebrow="Questions" title="Frequently asked questions" />
          <Faq items={faqs} />
        </div>
      </section>

      <CtaBand
        eyebrow="Not an InfySkill student yet?"
        title={<>Start with a course, <em>earn your internship.</em></>}
        sub="Book a free counselling call and we will suggest the right course to get you internship-ready."
        primary={{ label: 'Book a free call →', href: '/contact?topic=Free counselling call' }}
        message="Hello InfySkill Team, I would like to know about internships."
      />
    </Page>
  );
}
