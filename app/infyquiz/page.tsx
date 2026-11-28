import type { Metadata } from 'next';
import { CtaBand, Page, PageHero, SectionHead } from '@/components/blocks';
import { site } from '@/lib/site';

export const metadata: Metadata = {
  title: 'InfyQuiz — Live interactive quizzes',
  description: 'Create, host and review classroom quizzes. Students join live quizzes with a room PIN and no account, or take assigned quizzes at their own pace.',
};

const roles = [
  { title: 'Institute admins', points: ['Create a shared quiz library', 'Invite teachers and assign quizzes', 'Manage teacher access'] },
  { title: 'Teachers', points: ['Open quizzes assigned by your institute', 'Host live quizzes for your class', 'Review results and game history'] },
  { title: 'Students', points: ['Join a live quiz with a room PIN and name', 'No account needed for live quizzes', 'Take assigned quizzes at your own pace'] },
];

const features = [
  ['Live quizzes', 'Run a quiz in class and watch answers come in as students play.'],
  ['Self-paced practice', 'Assign practice quizzes and scheduled tests students take in their own time.'],
  ['CSV question import', 'Bring your existing question banks in minutes.'],
  ['Images, code & maths', 'Ask questions with diagrams, code snippets and formulas.'],
];

function QuizMock() {
  return (
    <div className="is-prod is-quizc" style={{ minHeight: 0 }} aria-hidden="true">
      <span className="badge"><i>iQ</i>Room 482 913</span>
      <p style={{ marginTop: 12 }}>Question 4 of 10 · 42 players</p>
      <div className="is-mock">
        <div className="is-qq">Which data structure works on LIFO?</div>
        <div className="is-qopt">A · Queue</div>
        <div className="is-qopt ok">B · Stack <span>✓</span></div>
        <div className="is-qopt">C · Linked list</div>
        <div className="is-qopt">D · Tree</div>
      </div>
    </div>
  );
}

export default function InfyQuizPage() {
  return (
    <Page>
      <PageHero
        tone="quiz"
        eyebrow="InfyQuiz · Live interactive quizzes"
        title={<>Create. Host. <em style={{ color: 'var(--is-quiz)' }}>Learn.</em></>}
        lead="Interactive quizzes for institutes, teachers and students. Teachers host live quizzes, students join with a PIN on their phones, and everyone sees results instantly."
        aside={<QuizMock />}
        actions={
          <>
            <a className="is-btn is-btn-quiz" href={site.infyquizUrl} target="_blank" rel="noopener noreferrer">Open InfyQuiz ↗</a>
            <a className="is-btn is-btn-line" href={site.infyquizUrl} target="_blank" rel="noopener noreferrer">Join a quiz with a PIN</a>
          </>
        }
      >
        <div className="is-pills">
          <span>No student sign-up</span>
          <span>Works on any phone</span>
          <span>Live since Oct 2026</span>
        </div>
      </PageHero>

      <section className="is-section soft">
        <div className="is-wrap">
          <SectionHead center eyebrow="Built for everyone in the room" title={<>One platform, <em>three roles.</em></>} />
          <div className="is-grid-3">
            {roles.map((r, i) => (
              <div className="is-card" key={r.title}>
                <div className="num" style={{ background: 'var(--is-quiz-soft)', color: 'var(--is-quiz)' }}>{i + 1}</div>
                <h3>{r.title}</h3>
                <ul>{r.points.map(p => <li key={p}>{p}</li>)}</ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="is-section">
        <div className="is-wrap">
          <SectionHead center eyebrow="Features" title={<>Everything a <em>quiz-led class</em> needs.</>} />
          <div className="is-grid-4">
            {features.map(([title, text]) => (
              <div className="is-card" key={title}>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CtaBand
        title={<>Bring live quizzes <em>to your classrooms.</em></>}
        primary={{ label: 'Talk to us →', href: '/contact?topic=InfyQuiz' }}
        message="Hello InfySkill Team, I would like to know more about InfyQuiz for our institute."
      />
    </Page>
  );
}
