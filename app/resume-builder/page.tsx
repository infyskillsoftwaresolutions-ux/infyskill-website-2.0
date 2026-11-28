import type { Metadata } from 'next';
import Link from 'next/link';
import { CtaBand, Page, SectionHead } from '@/components/blocks';
import ResumeBuilder from '@/components/tools/ResumeBuilder';

export const metadata: Metadata = {
  title: 'Free Resume Builder for students — download PDF',
  description: 'Build a clean, professional resume in minutes. Three templates, live preview and free PDF download. No login needed.',
};

export default function ResumeBuilderPage() {
  return (
    <Page>
      <section className="is-phero" style={{ padding: "40px 0 28px" }}>
        <div className="is-wrap">
          <nav className="is-crumb" aria-label="Breadcrumb">
            <Link href="/student-tools">Student tools</Link>
            <span aria-hidden="true">/</span>
          </nav>
          <span className="is-eyebrow">Free · No login needed</span>
          <h1 className="is-h1" style={{ margin: '14px 0 10px', fontSize: 'clamp(30px, 3.4vw, 44px)' }}>
            Free <em>Resume Builder</em>
          </h1>
          <p className="is-lead">Fill in 7 quick steps, pick a design and download a professional PDF. Made for students and freshers.</p>
        </div>
      </section>

      <section style={{ paddingBottom: 80 }}>
        <div className="is-wrap">
          <ResumeBuilder />
        </div>
      </section>

      <section className="is-section soft">
        <div className="is-wrap">
          <SectionHead center eyebrow="Resume tips" title={<>What recruiters <em>look for.</em></>} />
          <div className="is-grid-3">
            {[
              ['Keep it to one page', 'As a student or fresher, one clear page is enough. Remove anything that is not relevant to the job.'],
              ['Show what you built', 'Projects and internships prove your skills. Mention the tools you used and the result.'],
              ['Use action words', 'Start each point with words like Built, Designed, Improved, Led or Solved.'],
            ].map(([title, text]) => (
              <div className="is-card" key={title}>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CtaBand
        eyebrow="Get it reviewed"
        title={<>Want your resume <em>checked by a mentor?</em></>}
        sub="InfySkill students get resume reviews and mock interviews as part of placement support."
        primary={{ label: 'Book a free counselling call →', href: '/contact?topic=Free counselling call' }}
        message="Hello InfySkill Team, I would like help with my resume."
      />
    </Page>
  );
}
