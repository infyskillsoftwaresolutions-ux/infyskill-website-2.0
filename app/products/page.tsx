import type { Metadata } from 'next';
import Link from 'next/link';
import { CtaBand, Page, PageHero, SectionHead } from '@/components/blocks';
import { site } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Products — InfyTrak and InfyQuiz',
  description: 'InfyTrak for placement assessment and campus management, and InfyQuiz for live classroom quizzes. Built by InfySkill from real classroom experience.',
};

function ListCard({ title, items, tone }: { title: string; items: string[]; tone: 'trak' | 'quiz' }) {
  return (
    <div className="is-card" style={{ background: tone === 'trak' ? 'var(--is-trak-soft)' : 'var(--is-quiz-soft)', borderColor: 'transparent' }}>
      <h3>{title}</h3>
      <ul>
        {items.map(i => <li key={i}>{i}</li>)}
      </ul>
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Page>
      <PageHero
        eyebrow="InfySkill products"
        title={<>Platforms built from <em>our classroom experience.</em></>}
        lead="We built InfyTrak and InfyQuiz to solve problems we saw every day in colleges: measuring placement readiness and keeping classes engaged. Now your institution can use them too."
        actions={
          <>
            <Link className="is-btn is-btn-blue" href="/contact?topic=InfyTrak">Book a demo →</Link>
            <Link className="is-btn is-btn-line" href="#infyquiz">See InfyQuiz</Link>
          </>
        }
        aside={
          <div style={{ display: 'grid', gap: 16 }}>
            <div className="is-prod is-trak" style={{ minHeight: 0, padding: 28 }} aria-hidden="true">
              <span className="badge"><i>IT</i>InfyTrak · Readiness</span>
              <div className="is-mock" style={{ marginTop: 16 }}>
                <div className="is-mrow">Aptitude<i style={{ '--w': '82%' } as React.CSSProperties} /><b>82%</b></div>
                <div className="is-mrow">Coding<i style={{ '--w': '71%' } as React.CSSProperties} /><b>71%</b></div>
              </div>
            </div>
            <div className="is-prod is-quizc" style={{ minHeight: 0, padding: 28 }} aria-hidden="true">
              <span className="badge"><i>iQ</i>InfyQuiz · Room 482 913</span>
              <div className="is-mock" style={{ marginTop: 16 }}>
                <div className="is-qq">Which data structure works on LIFO?</div>
                <div className="is-qopt ok">B · Stack <span>✓</span></div>
              </div>
            </div>
          </div>
        }
      />

      <section className="is-section soft" id="infytrak">
        <div className="is-wrap">
          <div className="is-head">
            <span className="is-eyebrow" style={{ background: '#e6ecff', color: 'var(--is-trak)' }}>InfyTrak · Placement assessment &amp; campus portal</span>
            <h2 className="is-h2">Assess, train and track every student, <em style={{ color: 'var(--is-trak)' }}>to placement day.</em></h2>
            <p className="is-sub">One secure portal for your placement cell, faculty and students, with tests, practice, proctoring and readiness reports.</p>
          </div>
          <div className="is-grid-2">
            <ListCard
              tone="trak"
              title="How it helps colleges"
              items={[
                'One portal for admins, faculty and students',
                'Aptitude, reasoning, verbal, technical, coding, SQL and communication tests',
                'Live exams, assignments and open test links',
                'Proctoring with SecureExam, ProctorCam and integrity reports',
                'Readiness reports for every student and batch',
                'Each college’s data kept separate, stored in India',
              ]}
            />
            <ListCard
              tone="trak"
              title="How it helps students"
              items={[
                'Practice Zone with instant answers and explanations',
                'Company-style mock placement drives',
                'Coding practice in 8 languages, plus SQL',
                'Spoken English practice and AI mock interviews',
                'Daily challenges, streaks and leaderboards',
                'Personal readiness report and weak-topic guidance',
              ]}
            />
          </div>
          <div className="is-pills" style={{ justifyContent: 'center' }}>
            <span>11 question types</span><span>8 programming languages</span><span>3 SQL databases</span><span>AI interviews</span><span>Spoken English</span><span>AI essay scoring</span>
          </div>
          <div className="is-actions" style={{ justifyContent: 'center' }}>
            <Link className="is-btn is-btn-trak" href="/infytrak">Explore InfyTrak →</Link>
            <a className="is-btn is-btn-line" href={site.infytrakUrl} target="_blank" rel="noopener noreferrer">infytrak.infyskill.in ↗</a>
          </div>
          <p className="is-note" style={{ textAlign: 'center' }}>Priced per active student, monthly or yearly. Contact us for a quote.</p>
        </div>
      </section>

      <section className="is-section" id="infyquiz">
        <div className="is-wrap">
          <div className="is-head">
            <span className="is-eyebrow" style={{ background: 'var(--is-quiz-soft)', color: 'var(--is-quiz)' }}>InfyQuiz · Live interactive quizzes</span>
            <h2 className="is-h2">Create. Host. <em style={{ color: 'var(--is-quiz)' }}>Learn.</em></h2>
            <p className="is-sub">Interactive quizzes for institutes, teachers and students. Free for students, with paid plans for institutes.</p>
          </div>
          <div className="is-grid-3">
            <ListCard tone="quiz" title="For institutes (paid)" items={['Create a shared quiz library', 'Invite teachers and assign quizzes', 'Manage teacher access']} />
            <ListCard tone="quiz" title="For teachers" items={['Host live quizzes for your class', 'Open quizzes assigned by your institute', 'Review results and game history']} />
            <ListCard tone="quiz" title="For students (free)" items={['Join a live quiz with a room PIN', 'No account needed', 'Take assigned quizzes at your own pace']} />
          </div>
          <div className="is-pills" style={{ justifyContent: 'center' }}>
            <span>Live quizzes</span><span>Self-paced practice</span><span>CSV question import</span><span>Images, code &amp; maths</span>
          </div>
          <div className="is-actions" style={{ justifyContent: 'center' }}>
            <Link className="is-btn is-btn-quiz" href="/infyquiz">Explore InfyQuiz →</Link>
            <a className="is-btn is-btn-line" href={site.infyquizUrl} target="_blank" rel="noopener noreferrer">iq.infyskill.com ↗</a>
          </div>
        </div>
      </section>

      <section className="is-section soft">
        <div className="is-wrap">
          <SectionHead center eyebrow="Better together" title={<>Platforms plus training, <em>one partner.</em></>} />
          <div className="is-journey">
            {[
              ['🧪', 'Diagnose', 'Start with a diagnostic test on InfyTrak.'],
              ['🎓', 'Train', 'InfySkill trainers focus on the weak topics.'],
              ['⚡', 'Engage', 'InfyQuiz keeps every class active.'],
              ['📈', 'Track', 'Readiness reports show who is ready.'],
            ].map(([icon, title, text], i) => (
              <div className="is-jstep" key={title}>
                <div className="ic" aria-hidden="true">{icon}</div>
                <span className="k">Step {i + 1}</span>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CtaBand
        eyebrow="See it in action"
        title={<>Book a demo <em>for your institution.</em></>}
        sub="We'll walk your team through InfyTrak and InfyQuiz with examples from your own courses."
        primary={{ label: 'Book a demo →', href: '/contact?topic=InfyTrak' }}
        message="Hello InfySkill Team, I would like a demo of InfyTrak and InfyQuiz."
      />
    </Page>
  );
}
