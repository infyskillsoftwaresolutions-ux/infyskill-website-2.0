import type { Metadata } from 'next';
import Link from 'next/link';
import { CtaBand, Faq, Page, PageHero, Photo, SectionHead } from '@/components/blocks';
import { site } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Campus Recruitment Training (CRT)',
  description: 'Placement preparation for final-year students: aptitude, reasoning, verbal ability, technical and coding skills, mock tests and interview practice, delivered on campus.',
};

// TODO: confirm module list, typical durations and batch sizes with the InfySkill team.
const modules = [
  { title: 'Quantitative aptitude', points: ['Numbers, percentages, ratios', 'Time, speed and work', 'Data interpretation'] },
  { title: 'Logical reasoning', points: ['Puzzles and arrangements', 'Series and coding-decoding', 'Critical reasoning'] },
  { title: 'Verbal ability', points: ['Reading comprehension', 'Grammar and vocabulary', 'Email and essay writing'] },
  { title: 'Technical skills', points: ['Programming fundamentals', 'Data structures basics', 'DBMS, OS and networks'] },
  { title: 'Coding practice', points: ['Problem solving in C, Java or Python', 'Company-style coding rounds', 'SQL queries'] },
  { title: 'Interview readiness', points: ['Resume building', 'Group discussion practice', 'Mock HR and technical interviews'] },
];

const faqs: [string, string][] = [
  ['How long is a CRT programme?', 'Programmes are planned around your academic calendar and placement season. Tell us your student numbers and timeline, and we will propose a schedule.'],
  ['Can the training be customised for our students?', 'Yes. We can start with a diagnostic test on InfyTrak and focus the training on the topics where your batch needs the most help.'],
  ['Is it delivered on campus or online?', 'Both. Most CRT programmes run on campus, and online sessions can be added for revision and practice.'],
  ['How do we measure progress?', 'Students take regular mock tests, and InfyTrak readiness reports show progress for each student and batch.'],
];

export default function CrtPage() {
  return (
    <Page>
      <PageHero
        crumb={['Academy', '/academy']}
        eyebrow="Campus Recruitment Training"
        title={<>Get your final years <em>placement-ready.</em></>}
        lead="Structured preparation for aptitude, reasoning, verbal, technical and coding rounds, with mock tests and interview practice that mirror real company drives."
        image="/images/events/mandava-lab-session-students.jpg"
        imageAlt="Students practising in a college computer lab during campus recruitment training"
        actions={
          <>
            <Link className="is-btn is-btn-blue" href="/contact?topic=CRT">Plan CRT for your college →</Link>
            <a className="is-btn is-btn-line" href={`tel:${site.phones[0].replace(/\s/g, '')}`}>Call {site.phones[0]}</a>
          </>
        }
      >
        <div className="is-pills">
          <span>On campus</span>
          <span>Mock drives</span>
          <span>Readiness reports</span>
        </div>
      </PageHero>

      <section className="is-section soft">
        <div className="is-wrap">
          <SectionHead center eyebrow="What we cover" title={<>Every round of a <em>placement drive.</em></>} sub="Modules are combined and weighted based on your students' current level and target companies." />
          <div className="is-grid-3">
            {modules.map((m, i) => (
              <div className="is-card" key={m.title}>
                <div className="num">{String(i + 1).padStart(2, '0')}</div>
                <h3>{m.title}</h3>
                <ul>
                  {m.points.map(p => <li key={p}>{p}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="is-section">
        <div className="is-wrap is-split">
          <Photo src="/images/events/vignan-classroom-about-infyskill.jpg" alt="An InfySkill trainer introducing a training programme in a college classroom" />
          <div>
            <span className="is-eyebrow">How it works</span>
            <h2 className="is-h2" style={{ marginTop: 16 }}>Measured from <em>day one.</em></h2>
            <div className="is-steps">
              {[
                ['Diagnostic test', 'Students take a baseline test on InfyTrak so training starts where they are.'],
                ['Focused training', 'Trainers cover each module with practice problems and doubt-clearing.'],
                ['Mock drives', 'Company-style tests and interviews build confidence before the real thing.'],
                ['Readiness report', 'You see who is ready and who needs more support, by topic.'],
              ].map(([title, text], i) => (
                <div className="is-step" key={title}>
                  <span className="n">{i + 1}</span>
                  <div><h3>{title}</h3><p>{text}</p></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="is-section soft">
        <div className="is-wrap">
          <SectionHead center eyebrow="Questions" title="Frequently asked questions" />
          <Faq items={faqs} />
        </div>
      </section>

      <CtaBand title={<>Plan CRT for <em>your next batch.</em></>} message="Hello InfySkill Team, I would like to discuss Campus Recruitment Training for our college." />
    </Page>
  );
}
