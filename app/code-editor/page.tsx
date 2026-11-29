import type { Metadata } from 'next';
import Link from 'next/link';
import { CtaBand, Page, SectionHead } from '@/components/blocks';
import CodeEditor from '@/components/tools/CodeEditorLazy';

export const metadata: Metadata = {
  title: 'Online Code Editor — run Python, Java, C, C++ & JavaScript free',
  description: 'Free online code editor for students. Write and run Python, Java, C, C++ and JavaScript in your browser. No login needed.',
};

export default function CodeEditorPage() {
  return (
    <Page>
      <section className="is-phero" style={{ padding: "36px 0 24px" }}>
        <div className="is-wrap">
          <nav className="is-crumb" aria-label="Breadcrumb">
            <Link href="/student-tools">Student tools</Link>
            <span aria-hidden="true">/</span>
          </nav>
          <span className="is-eyebrow">Free · No login needed</span>
          <h1 className="is-h1" style={{ margin: '12px 0 8px', fontSize: 'clamp(28px, 3.2vw, 42px)' }}>
            Online <em>Code Editor</em>
          </h1>
          <p className="is-lead">Write and run Python, Java, C, C++ and JavaScript in your browser. Practise lab programs and interview questions.</p>
        </div>
      </section>

      <section style={{ paddingBottom: 80 }}>
        <div className="is-wrap">
          <CodeEditor />
        </div>
      </section>

      <section className="is-section soft">
        <div className="is-wrap">
          <SectionHead center eyebrow="How to use it" title={<>Three steps <em>to run your code.</em></>} />
          <div className="is-grid-3">
            {[
              ['1', 'Pick a language', 'Choose Python, Java, C, C++ or JavaScript. Each one starts with a small example.'],
              ['2', 'Write your code', 'Type your program. If it asks for input, the editor will ask you for the values when you press Run.'],
              ['3', 'Run and check', 'Click Run code or press Ctrl + Enter. The output and any errors appear on the right.'],
            ].map(([n, title, text]) => (
              <div className="is-card" key={n}>
                <div className="num">{n}</div>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CtaBand
        eyebrow="Want structured practice?"
        title={<>Learn to code with <em>live classes.</em></>}
        sub="Join a live online course in Python, Java, DSA or Full Stack, with doubt sessions and 1 year of LMS access."
        primary={{ label: 'Explore courses →', href: '/academy' }}
        message="Hello InfySkill Team, I would like to know about your programming courses."
      />
    </Page>
  );
}
