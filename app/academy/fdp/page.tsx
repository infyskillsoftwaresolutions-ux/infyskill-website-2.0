import type { Metadata } from 'next';
import Link from 'next/link';
import { CtaBand, Faq, Page, PageHero, Photo, SectionHead } from '@/components/blocks';

export const metadata: Metadata = {
  title: 'Faculty Development Programmes (FDP)',
  description: 'Hands-on faculty development programmes on AI, machine learning, data science, full stack development, cloud and more, delivered on campus or online.',
};

// TODO: confirm the FDP topic list and formats with the InfySkill team.
const topics = [
  { title: 'Artificial Intelligence & ML', text: 'Machine-learning foundations, model building with Python and practical classroom use cases.' },
  { title: 'Data Science & Analytics', text: 'Data cleaning, visualisation and analysis with Python, pandas and dashboards.' },
  { title: 'Full Stack Development', text: 'Modern web development with React, Node.js and databases, from setup to deployment.' },
  { title: 'Python Programming', text: 'Teaching-ready Python, from fundamentals to libraries used in industry.' },
  { title: 'IoT & Embedded Systems', text: 'Sensors, Arduino and connected-device projects for labs and student projects.' },
  { title: 'Cybersecurity Basics', text: 'Security concepts, common tools and safe lab practices.' },
];

const faqs: [string, string][] = [
  ['Who are the FDPs designed for?', 'Faculty from engineering and degree colleges who want hands-on, up-to-date knowledge they can bring into their teaching and labs.'],
  ['Can we choose the topic?', 'Yes. Tell us your departments and goals, and we will suggest a topic and agenda, or build one around your syllabus.'],
  ['Do participants get certificates?', 'Participation certificates can be issued. Confirm the details when planning the programme.'],
  ['Online or on campus?', 'Both formats are available. Hands-on lab sessions work best on campus.'],
];

export default function FdpPage() {
  return (
    <Page>
      <PageHero
        crumb={['Academy', '/academy']}
        eyebrow="Faculty Development Programmes"
        title={<>Keep your faculty <em>ahead of the curve.</em></>}
        lead="Hands-on programmes on emerging technologies, designed so faculty can take what they learn straight into their classrooms and labs."
        image="/images/image07.jpg"
        imageAlt="Faculty members at an InfySkill development programme"
        actions={
          <>
            <Link className="is-btn is-btn-blue" href="/contact?topic=FDP">Plan an FDP →</Link>
            <Link className="is-btn is-btn-line" href="/workshops">See workshop topics</Link>
          </>
        }
      >
        <div className="is-pills">
          <span>Hands-on labs</span>
          <span>Custom agendas</span>
          <span>On campus or online</span>
        </div>
      </PageHero>

      <section className="is-section soft">
        <div className="is-wrap">
          <SectionHead center eyebrow="Popular topics" title={<>Programmes on <em>what industry uses today.</em></>} sub="Choose a topic below, or ask us to build an agenda around your departments." />
          <div className="is-grid-3">
            {topics.map((t, i) => (
              <div className="is-card" key={t.title}>
                <div className="num">{String(i + 1).padStart(2, '0')}</div>
                <h3>{t.title}</h3>
                <p>{t.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="is-section">
        <div className="is-wrap is-split rev">
          <Photo src="/images/image19.jpg" alt="InfySkill team with faculty at a partner college" />
          <div>
            <span className="is-eyebrow">Why InfySkill</span>
            <h2 className="is-h2" style={{ marginTop: 16 }}>Built for <em>teaching,</em> not just learning.</h2>
            <ul className="is-checks">
              <li>Practical sessions where every participant builds and runs code.</li>
              <li>Material faculty can adapt for their own lectures and labs.</li>
              <li>Agendas aligned with your syllabus and accreditation goals.</li>
              <li>Follow-up support for student projects and workshops.</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="is-section soft">
        <div className="is-wrap">
          <SectionHead center eyebrow="Questions" title="Frequently asked questions" />
          <Faq items={faqs} />
        </div>
      </section>

      <CtaBand title={<>Plan an FDP <em>for your faculty.</em></>} message="Hello InfySkill Team, I would like to discuss a Faculty Development Programme for our college." />
    </Page>
  );
}
