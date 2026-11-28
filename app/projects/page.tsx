import type { Metadata } from 'next';
import Link from 'next/link';
import { CtaBand, Faq, Page, PageHero, SectionHead } from '@/components/blocks';
import EnquiryForm from '@/components/EnquiryForm';

export const metadata: Metadata = {
  title: 'Final-year project guidance',
  description:
    'Final-year and academic project guidance for engineering and degree students: AI/ML, web, IoT, data science, cloud and core engineering. Build it, understand it, present it.',
};

const domains = [
  ['AI', 'AI & Machine Learning', 'Prediction, classification and intelligent applications.', 'Document classification assistant'],
  ['</>', 'Web & App Development', 'Useful interfaces, APIs and database-backed apps.', 'Campus event management portal'],
  ['IoT', 'IoT & Embedded Systems', 'Sensors, devices and software for practical problems.', 'Environmental monitoring dashboard'],
  ['DS', 'Data Science & Analytics', 'Turn datasets into visual insights and analysis.', 'Student performance analytics'],
  ['☁', 'Cloud & Software Systems', 'Deployment, storage and connected services.', 'Cloud-based file manager'],
  ['⚙', 'Core Engineering', 'Electrical, mechanical and civil engineering projects.', 'Share your department and requirements'],
];

const faqs: [string, string][] = [
  ['Can I bring my own project idea?', 'Yes. Share your idea, department and college requirements. We will discuss whether it is achievable, the right technology and the guidance you need.'],
  ['I have already started my project. Can you help?', 'Yes. Tell us what you have built, what works and where you are stuck, so we know if you need debugging, implementation help or documentation support.'],
  ['What support is included?', 'Source code explanation, report, presentation, demo and viva preparation can be discussed. The deliverables, timeline and fee are confirmed with you before we start.'],
  ['How long will my project take?', 'It depends on the scope, hardware needs and your college deadline. Mention your submission date in the form so we can plan.'],
];

export default function ProjectsPage() {
  return (
    <Page>
      <PageHero
        crumb={['Academy', '/academy']}
        eyebrow="Final-year project guidance"
        title={<>Build a project you <em>understand and can explain.</em></>}
        lead="From choosing a problem to facing your viva, get practical guidance for your final-year or academic project."
        image="/images/image14.jpg"
        imageAlt="Students working on projects in a college computer lab"
        actions={
          <>
            <Link className="is-btn is-btn-blue" href="#discuss">Discuss my project →</Link>
            <Link className="is-btn is-btn-line" href="#domains">See domains</Link>
          </>
        }
      >
        <div className="is-pills">
          <span>Project development</span>
          <span>Documentation</span>
          <span>Viva preparation</span>
        </div>
      </PageHero>

      <section className="is-section soft" id="domains">
        <div className="is-wrap">
          <SectionHead center eyebrow="Pick a direction" title={<>A domain for <em>your next idea.</em></>} sub="These are starting points. The final scope is shaped around your department and college requirements." />
          <div className="is-grid-3">
            {domains.map(([icon, title, text, example]) => (
              <div className="is-card" key={title}>
                <div className="num" aria-hidden="true">{icon}</div>
                <h3>{title}</h3>
                <p>{text}</p>
                <p style={{ marginTop: 10, fontSize: 14 }}><b>Example:</b> {example}</p>
              </div>
            ))}
          </div>
          <div className="is-pills" style={{ justifyContent: 'center', marginTop: 28 }}>
            {['CSE', 'IT', 'ECE', 'EEE', 'Mechanical', 'Civil', 'Python', 'Java', 'AI/ML', 'IoT', 'Web', 'Cloud', 'Embedded'].map(t => <span key={t}>{t}</span>)}
          </div>
        </div>
      </section>

      <section className="is-section">
        <div className="is-wrap">
          <SectionHead center eyebrow="What we help with" title={<>Build it. Understand it. <em>Present it.</em></>} />
          <div className="is-grid-4">
            {[
              ['Concept & planning', 'Problem statement, objectives, technology stack and approach.'],
              ['Development', 'Implementation, source code, testing and how the solution works.'],
              ['Report & slides', 'Project documentation and presentation, plus paper support where relevant.'],
              ['Demo & viva', 'Practise your demo and explain your choices, results and limits.'],
            ].map(([title, text], i) => (
              <div className="is-card" key={title}>
                <div className="num">{String(i + 1).padStart(2, '0')}</div>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="is-section soft" id="discuss">
        <div className="is-wrap is-split" style={{ alignItems: 'start' }}>
          <div>
            <span className="is-eyebrow">How it works</span>
            <h2 className="is-h2" style={{ marginTop: 16 }}>From first call <em>to final viva.</em></h2>
            <div className="is-steps">
              {[
                ['Share your requirements', 'Department, domain, team size and submission date.'],
                ['Agree on a plan', 'Scope, deliverables, fee and milestones confirmed up front.'],
                ['Build and review', 'Work through the build and check progress together.'],
                ['Prepare to present', 'Review the demo, report and your understanding.'],
              ].map(([title, text], i) => (
                <div className="is-step" key={title}>
                  <span className="n">{i + 1}</span>
                  <div><h3>{title}</h3><p>{text}</p></div>
                </div>
              ))}
            </div>
          </div>
          <EnquiryForm defaultTopic="Project guidance" />
        </div>
      </section>

      <section className="is-section">
        <div className="is-wrap">
          <SectionHead center eyebrow="Questions" title="Before you start" />
          <Faq items={faqs} />
        </div>
      </section>

      <CtaBand
        eyebrow="Not sure where to start?"
        title={<>Talk to us about <em>your idea.</em></>}
        sub="Share your department and deadline, and we will suggest a realistic project and plan."
        primary={{ label: 'Discuss my project →', href: '#discuss' }}
        message="Hello InfySkill Team, I would like guidance for my final-year project."
      />
    </Page>
  );
}
