import type { Metadata } from 'next';
import Link from 'next/link';
import { CtaBand, Page, SectionHead } from '@/components/blocks';
import { site } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Free student tools — resume, portfolio and code editor',
  description: 'Free tools for students: Resume Builder, Portfolio Website Builder, Online Code Editor, InfyQuiz and certificate verification. No login needed.',
};

const tools = [
  { icon: '📄', title: 'Free Resume Builder', text: 'Fill in your details, choose a template and download a clean PDF resume.', href: '/resume-builder', cta: 'Build my resume' },
  { icon: '🌐', title: 'Portfolio Website Builder', text: 'Create your own portfolio website with your projects and skills. No coding needed.', href: '/portfolio-builder', cta: 'Build my portfolio' },
  { icon: '💻', title: 'Online Code Editor', text: 'Write and run Python, Java, C, C++ and JavaScript right in your browser.', href: '/code-editor', cta: 'Open the editor' },
  { icon: '❓', title: 'Join a live quiz', text: 'Got a room PIN from your teacher? Join the quiz on InfyQuiz. Free for students.', href: site.infyquizUrl, cta: 'Open InfyQuiz', external: true },
  { icon: '✅', title: 'Verify a certificate', text: 'Check that an InfySkill certificate is genuine using its certificate ID.', href: '/verify-certificate', cta: 'Verify now' },
];

export default function StudentToolsPage() {
  return (
    <Page>
      <section className="is-phero" style={{ paddingBottom: 56 }}>
        <div className="is-wrap">
          <span className="is-eyebrow">Free · No login needed</span>
          <h1 className="is-h1" style={{ margin: '18px 0 14px', fontSize: 'clamp(34px, 4vw, 52px)' }}>
            Free tools <em>for students</em>
          </h1>
          <p className="is-lead">Everything you need to practise, present your work and get ready for placements, free to use.</p>
        </div>
      </section>

      <section style={{ paddingBottom: 96 }}>
        <div className="is-wrap">
          <div className="is-grid-3">
            {tools.map(t => {
              const body = (
                <>
                  <span style={{ width: 56, height: 56, borderRadius: 16, background: 'var(--is-blue-soft)', display: 'grid', placeItems: 'center', fontSize: 26, marginBottom: 18 }} aria-hidden="true">{t.icon}</span>
                  <h3>{t.title}</h3>
                  <p>{t.text}</p>
                  <p className="is-link" style={{ marginTop: 16 }}>{t.cta} {t.external ? '↗' : '→'}</p>
                </>
              );
              return t.external ? (
                <a className="is-card" key={t.title} href={t.href} target="_blank" rel="noopener noreferrer">{body}</a>
              ) : (
                <Link className="is-card" key={t.title} href={t.href}>{body}</Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="is-section soft">
        <div className="is-wrap">
          <SectionHead center eyebrow="Your privacy" title={<>Your work stays <em>on your device.</em></>} sub="The resume and portfolio builders save your details only in your own browser. Nothing is sent to us unless you contact us." />
        </div>
      </section>

      <CtaBand
        eyebrow="Want more than tools?"
        title={<>Get a personal <em>career roadmap.</em></>}
        sub="Book a free counselling call and we will suggest the right course and next steps for you."
        primary={{ label: 'Book a free call →', href: '/contact?topic=Free counselling call' }}
        message="Hello InfySkill Team, I would like a free counselling call."
      />
    </Page>
  );
}
