import type { Metadata } from 'next';
import Link from 'next/link';
import { CtaBand, Page, PageHero, SectionHead } from '@/components/blocks';
import { site } from '@/lib/site';

export const metadata: Metadata = {
  title: 'InfyTrak — Placement assessment for colleges',
  description: 'Assess, train and track every student from first test to placement day: aptitude, coding, SQL, spoken English, AI interviews, proctoring and readiness reports.',
};

const testTypes = [
  ['Aptitude', 'Quantitative aptitude with MCQ, numerical and fill-in answers, with optional negative marking.'],
  ['Logical reasoning', 'Reasoning sets, sectioned and timed like real placement drives.'],
  ['Verbal & reading', 'Reading comprehension with linked questions, grammar and vocabulary.'],
  ['Technical MCQs', 'Programming, data structures, DBMS, OS, networks or any subject you teach.'],
  ['Coding', 'Python, Java, C, C++, JavaScript, Go, C# and Kotlin in a secure sandbox with hidden test cases.'],
  ['SQL', 'Real queries on SQLite, PostgreSQL or MySQL, checked against expected output.'],
  ['Spoken English', 'Read-aloud and spoken answers scored for pronunciation and fluency, with a CEFR-aligned level.'],
  ['Email & essay writing', 'Written answers marked by AI on four criteria, with staff able to adjust any score.'],
  ['AI interviews', 'Spoken mock interviews with HR, technical and resume-based questions and a scorecard.'],
];

const pillars = [
  { title: 'Practice that sticks', points: ['Topic-wise Practice Zone', 'Daily challenge and streaks', 'College and branch leaderboards', 'Self-serve AI mock interviews'] },
  { title: 'Fair, secure exams', points: ['Full-screen SecureExam mode', 'ProctorCam on the student’s device', 'Live monitor for invigilators', 'Code similarity and integrity reports'] },
  { title: 'Tracking end to end', points: ['Scorecards and question analysis', 'One readiness score per student', 'Batch view of weak topics', 'CSV exports for every test'] },
];

function TrakMock() {
  return (
    <div className="is-prod is-trak" style={{ minHeight: 0 }} aria-hidden="true">
      <span className="badge"><i>IT</i>Readiness report</span>
      <p style={{ marginTop: 12 }}>Sample batch · 64 students</p>
      <div className="is-mock">
        <div className="is-mrow">Aptitude<i style={{ '--w': '82%' } as React.CSSProperties} /><b>82%</b></div>
        <div className="is-mrow">Reasoning<i style={{ '--w': '74%' } as React.CSSProperties} /><b>74%</b></div>
        <div className="is-mrow">Coding<i style={{ '--w': '71%' } as React.CSSProperties} /><b>71%</b></div>
        <div className="is-mrow">Communication<i style={{ '--w': '76%' } as React.CSSProperties} /><b>76%</b></div>
        <div className="is-mrow">Interview<i style={{ '--w': '68%' } as React.CSSProperties} /><b>68%</b></div>
      </div>
    </div>
  );
}

export default function InfyTrakPage() {
  return (
    <Page>
      <PageHero
        tone="trak"
        eyebrow="InfyTrak · Placement assessment"
        title={<>Assess, train and track <em>every student</em> to placement day.</>}
        lead="Aptitude, reasoning, technical, coding, SQL, communication and interview tests, plus practice, leaderboards and readiness reports, in one secure workspace for your placement cell."
        aside={<TrakMock />}
        actions={
          <>
            <a className="is-btn is-btn-trak" href={site.infytrakUrl} target="_blank" rel="noopener noreferrer">Book a demo ↗</a>
            <a className="is-btn is-btn-line" href={site.infytrakUrl} target="_blank" rel="noopener noreferrer">Visit infytrak.infyskill.in</a>
          </>
        }
      >
        <div className="is-pills">
          <span>11 question types</span>
          <span>8 languages + 3 SQL databases</span>
          <span>Data stored in India</span>
        </div>
      </PageHero>

      <section className="is-section soft">
        <div className="is-wrap">
          <SectionHead center eyebrow="Every kind of test" title={<>The tests companies <em>actually use.</em></>} sub="Mix any of these in one test, with sections, timers, random question pools and negative marking." />
          <div className="is-grid-3">
            {testTypes.map(([title, text]) => (
              <div className="is-card" key={title}>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="is-section">
        <div className="is-wrap">
          <SectionHead center eyebrow="Beyond tests" title={<>Practice, integrity and <em>clear reporting.</em></>} />
          <div className="is-grid-3">
            {pillars.map(p => (
              <div className="is-card" key={p.title}>
                <h3>{p.title}</h3>
                <ul>{p.points.map(point => <li key={point}>{point}</li>)}</ul>
              </div>
            ))}
          </div>
          <p className="is-note" style={{ textAlign: 'center' }}>
            Run tests as live exams, assignments with deadlines, or open links with email-code sign-in. Separate access for college admins, faculty and students.
          </p>
        </div>
      </section>

      <section className="is-section soft">
        <div className="is-wrap is-split">
          <div>
            <span className="is-eyebrow">Pricing</span>
            <h2 className="is-h2" style={{ marginTop: 16 }}>Pay for the students you have and <em>the features you use.</em></h2>
            <p className="is-sub" style={{ marginTop: 14 }}>
              A simple subscription per active student, monthly or yearly. AI features such as interviews and spoken English are billed only when used.
            </p>
            <div className="is-actions">
              <a className="is-btn is-btn-trak" href={site.infytrakUrl} target="_blank" rel="noopener noreferrer">Get a quote ↗</a>
              <Link className="is-btn is-btn-line" href="/academy/crt">Pair it with CRT</Link>
            </div>
          </div>
          <div className="is-card">
            <h3>Works best with InfySkill training</h3>
            <ul>
              <li>Start CRT with a diagnostic test</li>
              <li>Use InfySkill&apos;s company-style mock drives</li>
              <li>Track every batch with readiness reports</li>
              <li>Keep students practising between sessions</li>
            </ul>
          </div>
        </div>
      </section>

      <CtaBand title={<>See InfyTrak with <em>your own tests.</em></>} primary={{ label: 'Request a demo →', href: '/contact?topic=InfyTrak' }} message="Hello InfySkill Team, I would like a demo of InfyTrak for our college." />
    </Page>
  );
}
