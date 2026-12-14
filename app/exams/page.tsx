import type { Metadata } from 'next';
import './exams.css';
import { Page } from '@/components/blocks';
import ExamCards from '@/components/exams/ExamCards';
import { publicExams } from '@/lib/server/exams-store';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'Certification exams',
  description: 'Take an online InfySkill certification exam. Pass and get a certificate with your score and a QR code anyone can verify.',
  alternates: { canonical: '/exams' },
};

const STEPS: [string, string][] = [
  ['Choose an exam', 'Free exams start straight away. Paid exams need a quick registration.'],
  ['Register', 'Enter your name as it should appear on the certificate, and your email.'],
  ['Get your exam link', 'The exam opens on InfyTrak, our exam platform.'],
  ['Write the exam', 'Sign in on InfyTrak with the same email you registered with.'],
  ['Get your certificate', 'Pass and your certificate PDF, with your score, is emailed within 2 working days.'],
];

export default function ExamsPage() {
  let exams: ReturnType<typeof publicExams> = [];
  try {
    exams = publicExams();
  } catch (error) {
    console.error('Exams list failed', error);
  }
  return (
    <Page>
      <div className="is-wrap">
        <section className="ex-hero">
          <span className="is-eyebrow">🎓 Certification exams</span>
          <h1 className="is-h1">Take an exam. <em>Earn a certificate</em> anyone can verify.</h1>
          <p className="is-lead">Short online exams on in-demand skills. Pass and we email you an InfySkill certificate with your score and a QR code that recruiters can check on our website.</p>
          <div className="ex-trust">
            <span>✅ Free and paid exams</span><span>📜 Certificate with score &amp; QR verification</span><span>🏅 ISO 9001:2015 certified company</span>
          </div>
        </section>
        <ExamCards
          exams={exams.map(e => ({
            slug: e.slug, title: e.title, category: e.category, summary: e.summary, topics: e.topics,
            questions: e.questions, durationMin: e.durationMin, passPercent: e.passPercent, feePaise: e.feePaise,
          }))}
        />
        <section className="ex-how" aria-labelledby="ex-how-h">
          <h2 id="ex-how-h">How it works</h2>
          <ol className="ex-hs">
            {STEPS.map(([t, d], i) => <li key={t}><i>{i + 1}</i><b>{t}</b>{d}</li>)}
          </ol>
        </section>
      </div>
    </Page>
  );
}
