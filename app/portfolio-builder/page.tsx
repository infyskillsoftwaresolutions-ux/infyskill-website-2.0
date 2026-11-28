import type { Metadata } from 'next';
import Link from 'next/link';
import { CtaBand, Page, SectionHead } from '@/components/blocks';
import PortfolioBuilder from '@/components/tools/PortfolioBuilder';

export const metadata: Metadata = {
  title: 'Portfolio Website Builder — free for students',
  description: 'Create your own portfolio website in minutes. Add your projects and skills, pick a theme and download a ready website. No login, no coding needed.',
};

export default function PortfolioBuilderPage() {
  return (
    <Page>
      <section className="is-phero" style={{ padding: "40px 0 28px" }}>
        <div className="is-wrap">
          <nav className="is-crumb" aria-label="Breadcrumb">
            <Link href="/student-tools">Student tools</Link>
            <span aria-hidden="true">/</span>
          </nav>
          <span className="is-eyebrow">Free · No login · No coding</span>
          <h1 className="is-h1" style={{ margin: '14px 0 10px', fontSize: 'clamp(30px, 3.4vw, 44px)' }}>
            Portfolio <em>Website Builder</em>
          </h1>
          <p className="is-lead">Fill in 5 quick steps, pick a theme and download your own portfolio website. Show recruiters what you have built.</p>
        </div>
      </section>

      <section style={{ paddingBottom: 80 }}>
        <div className="is-wrap">
          <PortfolioBuilder />
        </div>
      </section>

      <section className="is-section soft">
        <div className="is-wrap">
          <SectionHead center eyebrow="Put it online for free" title={<>Your portfolio live <em>in 5 minutes.</em></>} sub="After downloading, use either free option below to get your own website link to share with recruiters." />
          <div className="is-grid-2">
            <div className="is-card">
              <h3>Option 1: Netlify Drop (easiest)</h3>
              <ul>
                <li>Rename the downloaded file to index.html</li>
                <li>Put it in a folder on your computer</li>
                <li>Open app.netlify.com/drop and drag the folder in</li>
                <li>You get a free link instantly</li>
              </ul>
            </div>
            <div className="is-card">
              <h3>Option 2: GitHub Pages</h3>
              <ul>
                <li>Create a repository named yourusername.github.io</li>
                <li>Upload the file and rename it to index.html</li>
                <li>Open Settings → Pages and choose the main branch</li>
                <li>Your site goes live at yourusername.github.io</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <CtaBand
        eyebrow="Need projects to show?"
        title={<>Build real projects <em>with InfySkill.</em></>}
        sub="Our live courses and internships help you build projects worth putting in your portfolio."
        primary={{ label: 'Explore courses →', href: '/academy' }}
        message="Hello InfySkill Team, I would like guidance on building projects for my portfolio."
      />
    </Page>
  );
}
