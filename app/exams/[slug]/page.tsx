import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import '../exams.css';
import { Page } from '@/components/blocks';
import ExamRegister from '@/components/exams/ExamRegister';
import { getExamBySlug, isOpen } from '@/lib/server/exams-store';

export const dynamic = 'force-dynamic';

function find(slug: string) {
  const e = getExamBySlug(slug);
  return e && e.status !== 'draft' ? e : null;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const e = find((await params).slug);
  if (!e) return { title: 'Exam not found' };
  return {
    title: e.title,
    description: e.summary || `Online InfySkill certification exam: ${e.title}. Pass to get a certificate with your score.`,
    alternates: { canonical: `/exams/${e.slug}` },
  };
}

export default async function ExamPage({ params }: { params: Promise<{ slug: string }> }) {
  const e = find((await params).slug);
  if (!e) notFound();
  const free = !e.feePaise;
  const open = isOpen(e);
  return (
    <Page>
      <div className="is-wrap">
        <nav className="ex-crumb" aria-label="Breadcrumb"><Link href="/exams">Exams</Link> › <b>{e.title}</b></nav>
        <div className="ex-dt">
          <div>
            <div className={`ex-dban${free ? ' free' : ''}`}>
              <small>InfySkill · Certificate exam · {e.category}</small>
              <h1>{e.title}</h1>
            </div>
            <div className="ex-f4">
              <div>Questions<b>{e.questions}</b></div>
              <div>Duration<b>{e.durationMin} minutes</b></div>
              <div>Pass mark<b>{e.passPercent}%</b></div>
              <div>{free ? 'Fee' : 'Attempts'}<b>{free ? 'Free' : `${e.attempts} per payment`}</b></div>
            </div>
            {(e.about || e.summary) && <section className="ex-sec"><h2>About this exam</h2><p>{e.about || e.summary}</p></section>}
            {e.topics.length > 0 && <section className="ex-sec"><h2>Topics covered</h2><div className="ex-tp">{e.topics.map(t => <span key={t}>{t}</span>)}</div></section>}
            <section className="ex-sec">
              <h2>Before you start</h2>
              <ul className="ex-rules">
                <li>Use the same email on InfyTrak that you register with here: that is where your certificate goes.</li>
                {!free && <li>Your exam link stays valid for {e.linkDays} days after payment.</li>}
                <li>A laptop or desktop with a stable internet connection is recommended.</li>
                <li>Results are checked and certificates emailed within 2 working days.</li>
              </ul>
            </section>
            <section className="ex-sec">
              <h2>Your certificate</h2>
              <div className="ex-mini">
                <div className="ex-mc" aria-hidden="true">
                  <span className="a">CERTIFICATE</span><span className="b">OF ACHIEVEMENT</span><span className="c">YOUR NAME</span>
                  <span className="d">{e.certificateTitle || e.title}</span>
                  <span className="s"><span>SCORE</span><span>%</span><span>GRADE</span><span>DATE</span></span>
                </div>
                <p>Issued by InfySkill EduTech Pvt. Ltd with your score, percentage and grade, a unique ID and a QR code. Anyone can check it is genuine at infyskill.in/verify-certificate.</p>
              </div>
            </section>
          </div>
          <ExamRegister slug={e.slug} feePaise={e.feePaise} passPercent={e.passPercent} open={open} />
        </div>
      </div>
    </Page>
  );
}
