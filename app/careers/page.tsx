import type { Metadata } from 'next';
import Link from 'next/link';
import ApplyForm from '@/components/ApplyForm';
import ApplyLink from '@/components/ApplyLink';
import { Page, PageHero, SectionHead } from '@/components/blocks';

export const metadata: Metadata = {
  title: 'Careers — join InfySkill',
  description: 'Join InfySkill as a Business Development Executive, Campus Ambassador or Technical Trainer, or apply for internships in web development, data analysis, digital marketing and HR.',
};

// TODO: confirm location, full-time/part-time and requirements for each role; add trainer domains.
const roles = [
  {
    title: 'Business Development Executive (BDE)',
    text: 'Connect with colleges and students, explain our programmes and products, and build long-term partnerships.',
    tags: ['Colleges & students', 'Partnerships', 'Communication'],
  },
  {
    title: 'Campus Ambassador',
    text: 'Represent InfySkill at your college. Share our programmes, organise events and help your classmates grow. Students can apply.',
    tags: ['For students', 'Part-time', 'Events & outreach'],
  },
  {
    title: 'Technical Trainer',
    text: 'Teach classes at partner colleges and online. Help students understand concepts and build real projects.',
    tags: ['Teach in colleges', 'Online classes', 'Domains to be announced'],
  },
];

const internships = [
  {
    title: 'Web Developer Intern',
    duration: '2–4 months',
    text: 'Build and improve responsive web pages and features for InfySkill websites and platforms, and fix issues across phones and laptops.',
    tags: ['HTML, CSS & JavaScript', 'React basics', 'Git'],
  },
  {
    title: 'Data Analyst Intern',
    duration: '2–4 months',
    text: 'Clean and analyse data, build reports and dashboards, and turn numbers into clear insights for the team.',
    tags: ['Excel / Google Sheets', 'SQL basics', 'Python or Power BI'],
  },
  {
    title: 'Digital Marketing Intern',
    duration: '3–6 months',
    text: 'Plan and create social media content, support campaigns and track results across Instagram, LinkedIn and YouTube.',
    tags: ['Social media', 'Content & Canva', 'Basic SEO'],
  },
  {
    title: 'HR Intern',
    duration: '3–6 months',
    text: 'Support recruitment from sourcing and screening to interview scheduling, and help with onboarding and employee records.',
    tags: ['Communication', 'Recruitment basics', 'Spreadsheets'],
  },
];

export default function CareersPage() {
  return (
    <Page>
      <PageHero
        eyebrow="Careers at InfySkill"
        title={<>Build careers <em>while you build yours.</em></>}
        lead="Join a young, fast-growing team helping thousands of students become job-ready."
        image="/images/events/mandava-python-lab-session.jpg"
        imageAlt="An InfySkill technical trainer teaching a Python class in a college lab"
        actions={
          <>
            <Link className="is-btn is-btn-blue" href="#apply">Apply now →</Link>
            <Link className="is-btn is-btn-line" href="#roles">See open roles</Link>
          </>
        }
      />

      <section className="is-section soft">
        <div className="is-wrap">
          <SectionHead center eyebrow="Why work with us" title={<>Work that <em>changes careers.</em></>} />
          <div className="is-grid-4">
            {[
              ['Purpose-driven work', 'Every day you help students move closer to their first job.'],
              ['Learn and grow fast', 'Take ownership early and learn from a hands-on team.'],
              ['Work with colleges', 'Meet faculty, placement officers and students across the region.'],
              ['Flexible roles', 'Full-time, part-time and student-friendly opportunities.'],
            ].map(([title, text]) => (
              <div className="is-card" key={title}>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="is-section" id="roles">
        <div className="is-wrap">
          <SectionHead eyebrow="Open roles" title={<>We&apos;re <em>hiring.</em></>} />
          <div style={{ display: 'grid', gap: 16 }}>
            {roles.map(r => (
              <div className="is-role" key={r.title}>
                <div>
                  <h3>{r.title}</h3>
                  <p>{r.text}</p>
                  <div className="tags">{r.tags.map(t => <span key={t}>{t}</span>)}</div>
                </div>
                <ApplyLink role={r.title} />
              </div>
            ))}
          </div>

          <div className="cr-intern" id="internships">
            <div className="cr-intern-head">
              <h3>Internships <span>4 open</span></h3>
              <p>For students and recent graduates. Work with our team on real tasks and get an internship certificate on completion.</p>
            </div>
            <div className="cr-intern-grid">
              {internships.map(r => (
                <article className="cr-intern-card" key={r.title}>
                  <div className="cr-intern-top">
                    <h4>{r.title}</h4>
                    <span className="cr-dur">⏱ {r.duration}</span>
                  </div>
                  <p>{r.text}</p>
                  <div className="tags">{r.tags.map(t => <span key={t}>{t}</span>)}</div>
                  <ApplyLink role={`${r.title} (${r.duration})`} label="Apply for this internship →" />
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="is-section soft" id="apply">
        <div className="is-wrap is-split" style={{ alignItems: 'start' }}>
          <div>
            <span className="is-eyebrow">How to apply</span>
            <h2 className="is-h2" style={{ marginTop: 16 }}>Four simple <em>steps.</em></h2>
            <div className="is-steps">
              {[
                ['Apply', 'Fill in the form with your details and resume link.'],
                ['Short call', 'Our team calls to understand your background.'],
                ['Interview', 'A discussion, plus a demo class for trainer roles.'],
                ['Offer', 'Join the team and get started.'],
              ].map(([title, text], i) => (
                <div className="is-step" key={title}>
                  <span className="n">{i + 1}</span>
                  <div><h3>{title}</h3><p>{text}</p></div>
                </div>
              ))}
            </div>
          </div>
          <ApplyForm roles={roles.map(r => r.title)} internships={internships.map(r => `${r.title} (${r.duration})`)} />
        </div>
      </section>
    </Page>
  );
}
