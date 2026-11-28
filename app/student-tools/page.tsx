import type { Metadata } from 'next';
import Link from 'next/link';
import { CtaBand, Faq, Page, SectionHead } from '@/components/blocks';
import { site } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Free student tools — resume, portfolio and code editor',
  description: 'Free tools for students: ATS-friendly Resume Builder, Portfolio Website Builder, Online Code Editor, InfyQuiz and certificate verification. No login needed.',
};

/* ---------- Mini previews drawn with CSS (no images to load) ---------- */
function ResumeMini() {
  return (
    <div className="st-mini st-mini-resume" aria-hidden="true">
      <div className="st-paper">
        <div className="st-ph-head"><b /><i /><i className="s" /></div>
        <div className="st-ph-cols">
          <div className="st-ph-side"><i /><i /><i className="s" /><span /><span /><span /></div>
          <div className="st-ph-main"><em /><i /><i /><i className="s" /><em /><i /><i className="s" /></div>
        </div>
      </div>
      <span className="st-chip ok">✓ ATS-friendly</span>
    </div>
  );
}

function PortfolioMini() {
  return (
    <div className="st-mini st-mini-portfolio" aria-hidden="true">
      <div className="st-browser">
        <div className="st-bar"><span /><span /><span /><i>yourname.github.io</i></div>
        <div className="st-site">
          <div className="st-site-hero"><div><b /><i /><i className="s" /><span className="st-btns"><em /><em className="o" /></span></div><div className="st-blob" /></div>
          <div className="st-site-cards"><span /><span /><span /></div>
        </div>
      </div>
    </div>
  );
}

function CodeMini() {
  return (
    <div className="st-mini st-mini-code" aria-hidden="true">
      <div className="st-ide">
        <div className="st-ide-bar"><span className="st-py">Py</span><i>main.py</i><span className="st-run">▶ Run</span></div>
        <div className="st-code">
          <div><span className="k">for</span> i <span className="k">in</span> <span className="f">range</span>(<span className="n">3</span>):</div>
          <div className="ind"><span className="f">print</span>(<span className="s">&quot;Hello&quot;</span>, i)</div>
        </div>
        <div className="st-term"><div>Hello 0</div><div>Hello 1</div><div>Hello 2</div></div>
      </div>
    </div>
  );
}

const mainTools = [
  {
    href: '/resume-builder',
    tag: 'Most used',
    title: 'Free Resume Builder',
    text: 'Create a professional, ATS-friendly resume in 7 quick steps and download it as a PDF.',
    points: ['3 templates & 5 colours', 'Resume strength meter', 'One-page PDF download'],
    cta: 'Build my resume',
    tone: 'blue',
    Mini: ResumeMini,
  },
  {
    href: '/portfolio-builder',
    tag: 'No coding',
    title: 'Portfolio Website Builder',
    text: 'Turn your projects and skills into your own website that you can share with recruiters.',
    points: ['Copy details from your resume', 'Light, Dark & Bold themes', 'Download and host free'],
    cta: 'Build my portfolio',
    tone: 'purple',
    Mini: PortfolioMini,
  },
  {
    href: '/code-editor',
    tag: '5 languages',
    title: 'Online Code Editor',
    text: 'Write and run Python, Java, C, C++ and JavaScript in your browser, on laptop or phone.',
    points: ['Ready practice examples', 'Input & output panels', 'Dark mode & full screen'],
    cta: 'Start coding',
    tone: 'green',
    Mini: CodeMini,
  },
] as const;

const faqs: [string, string][] = [
  ['Are these tools really free?', 'Yes. All tools on this page are free for every student. You do not need to join a course to use them.'],
  ['Do I need to create an account?', 'No. Just open a tool and start. There is no sign-up or login.'],
  ['Where is my data saved?', 'The resume, portfolio and code you write are saved only in your own browser on your device. Nothing is sent to us unless you contact us.'],
  ['Can I use them on my phone?', 'Yes. Every tool works on phones, tablets and laptops. For long resumes, a laptop is more comfortable.'],
  ['Will my resume pass company ATS checks?', 'Our templates use real text, standard fonts and standard section names so hiring software can read them. Choose the Classic template for company job portals.'],
];

export default function StudentToolsPage() {
  return (
    <Page>
      {/* Hero */}
      <section className="is-phero st-hero">
        <div className="is-wrap is-phero-grid">
          <div>
            <span className="is-eyebrow">Free for every student</span>
            <h1 className="is-h1">
              Free tools to get <em>placement-ready.</em>
            </h1>
            <p className="is-lead">Build your resume, create your portfolio website and practise coding, all in one place, free and without signing up.</p>
            <div className="st-badges">
              <span>✓ 100% free</span>
              <span>✓ No login</span>
              <span>✓ Works on phone</span>
              <span>✓ Saved on your device</span>
            </div>
            <div className="is-actions">
              <Link className="is-btn is-btn-blue" href="/resume-builder">Build my resume →</Link>
              <Link className="is-btn is-btn-line" href="#tools">See all tools</Link>
            </div>
          </div>
          <div className="st-stack" aria-hidden="true">
            <div className="st-stack-a"><CodeMini /></div>
            <div className="st-stack-b"><ResumeMini /></div>
            <div className="st-stack-c"><PortfolioMini /></div>
          </div>
        </div>
      </section>

      {/* Main tools */}
      <section className="is-section soft" id="tools">
        <div className="is-wrap">
          <SectionHead center eyebrow="Main tools" title={<>Three tools. <em>One goal: your first job.</em></>} />
          <div className="st-tools">
            {mainTools.map(({ Mini, ...t }) => (
              <Link href={t.href} className={`st-tool tone-${t.tone}`} key={t.href}>
                <div className="st-tool-visual"><Mini /></div>
                <div className="st-tool-body">
                  <span className="st-tag">{t.tag}</span>
                  <h3>{t.title}</h3>
                  <p>{t.text}</p>
                  <ul>
                    {t.points.map(p => <li key={p}>{p}</li>)}
                  </ul>
                  <span className="st-cta">{t.cta} →</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Use them together */}
      <section className="is-section">
        <div className="is-wrap">
          <SectionHead center eyebrow="Use them together" title={<>From blank page to <em>job applications.</em></>} sub="Each tool connects to the next, so you only type your details once." />
          <ol className="st-path">
            {[
              ['📄', 'Build your resume', 'Fill 7 steps and download an ATS-friendly PDF.', '/resume-builder'],
              ['🌐', 'Create your portfolio', 'One click copies your resume details into a website.', '/portfolio-builder'],
              ['💻', 'Practise coding', 'Solve examples in Python, Java, C, C++ or JavaScript.', '/code-editor'],
              ['🎯', 'Apply with confidence', 'Share your resume and portfolio link with recruiters.', '/students'],
            ].map(([icon, title, text, href], i) => (
              <li key={title}>
                <Link href={href}>
                  <span className="st-step-icon" aria-hidden="true">{icon}</span>
                  <small>Step {i + 1}</small>
                  <b>{title}</b>
                  <span>{text}</span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* More tools */}
      <section className="is-section soft">
        <div className="is-wrap">
          <SectionHead center eyebrow="More free tools" title={<>Handy for <em>class and beyond.</em></>} />
          <div className="st-more">
            <a className="st-more-card quiz" href={site.infyquizUrl} target="_blank" rel="noopener noreferrer">
              <span className="st-more-icon" aria-hidden="true">iQ</span>
              <div>
                <h3>Join a live quiz ↗</h3>
                <p>Got a room PIN from your teacher? Join the quiz on InfyQuiz. Free for students, no account needed.</p>
              </div>
            </a>
            <Link className="st-more-card verify" href="/verify-certificate">
              <span className="st-more-icon" aria-hidden="true">✓</span>
              <div>
                <h3>Verify a certificate →</h3>
                <p>Check that an InfySkill certificate is genuine using the certificate ID printed on it.</p>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="is-section">
        <div className="is-wrap">
          <SectionHead center eyebrow="Questions" title="Frequently asked questions" />
          <Faq items={faqs} />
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
