import type { Metadata } from 'next';
import Link from 'next/link';
import { CtaBand, Page, PageHero, SectionHead } from '@/components/blocks';

export const metadata: Metadata = {
  title: 'Workshops, bootcamps & free webinars',
  description: 'Hands-on technical workshops for students: web development, Python, machine learning, data science, Android, cybersecurity, AI, IoT, blockchain and UI/UX.',
};

const workshops = [
  { title: 'Web Development with HTML, CSS & JS', topics: ['HTML5 structure', 'CSS styling & layouts', 'JavaScript for interactivity'] },
  { title: 'Python Programming for Beginners', topics: ['Syntax, data types, conditionals', 'Functions & loops', 'Input and output'] },
  { title: 'Machine Learning with Python', topics: ['Introduction to ML and scikit-learn', 'Data preprocessing with pandas', 'Linear regression model'] },
  { title: 'Data Science with Python', topics: ['Data cleaning with pandas', 'Visualisation with matplotlib & seaborn'] },
  { title: 'Android App Development', topics: ['Android Studio or MIT App Inventor', 'Designing UI', 'Storing and displaying data'] },
  { title: 'Cybersecurity Basics', topics: ['Security concepts & tools', 'Password security', 'Basic Linux commands'] },
  { title: 'Artificial Intelligence with Python', topics: ['NLP basics', 'Chatbot logic flow', 'Working with AI APIs'] },
  { title: 'Internet of Things with Arduino', topics: ['Arduino basics', 'Working with sensors', 'Controlling devices from a phone'] },
  { title: 'Blockchain Basics', topics: ['What is a blockchain?', 'Hashing, mining and chaining blocks'] },
  { title: 'UI/UX Design with Figma', topics: ['UX research basics', 'Figma UI tools', 'Prototyping and feedback'] },
];

export default function WorkshopsPage() {
  return (
    <Page>
      <PageHero
        crumb={['Academy', '/academy']}
        eyebrow="Workshops & bootcamps"
        title={<>Learn it in a day. <em>Build it</em> by the end.</>}
        lead="Short, hands-on sessions where students go from concepts to a working result, run on your campus or online."
        image="/images/events/vignan-android-games-workshop-2023.jpg"
        imageAlt="Students at a two-day InfySkill workshop on Android games monetisation"
        actions={
          <>
            <Link className="is-btn is-btn-blue" href="/contact?topic=Workshop">Book a workshop →</Link>
            <Link className="is-btn is-btn-line" href="/academy/fdp">Workshops for faculty</Link>
          </>
        }
      >
        <div className="is-pills">
          <span>Hands-on</span>
          <span>Expert trainers</span>
          <span>On campus or online</span>
        </div>
      </PageHero>

      <section className="is-section soft">
        <div className="is-wrap">
          <SectionHead center eyebrow="Workshops we have run" title={<>Pick a topic, <em>or ask for one.</em></>} sub="Each workshop can be adapted to your students' year, branch and available lab time." />
          <div className="is-grid-3">
            {workshops.map((w, i) => (
              <div className="is-card" key={w.title}>
                <div className="num">{String(i + 1).padStart(2, '0')}</div>
                <h3>{w.title}</h3>
                <ul>
                  {w.topics.map(t => <li key={t}>{t}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="is-section">
        <div className="is-wrap">
          <SectionHead center eyebrow="Why students love them" title={<>More doing, <em>less listening.</em></>} />
          <div className="is-grid-4">
            {[
              ['Hands-on learning', 'Practical exercises and small projects reinforce every concept.'],
              ['Industry trainers', 'Learn from people who use these tools at work.'],
              ['Stronger resumes', 'Students leave with something to show and talk about.'],
              ['Peer network', 'Meet like-minded students and keep learning together.'],
            ].map(([title, text]) => (
              <div className="is-card" key={title}>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="is-section soft" id="webinars">
        <div className="is-wrap">
          <SectionHead center eyebrow="Free webinars" title={<>Learn from experts, <em>free of cost.</em></>} sub="Live online sessions on resumes, placements and personal branding, with Q&A at the end. Join our WhatsApp channel to get the next dates." />
          <div className="is-grid-3">
            {[
              ['📄', 'Resume Building Season', 'Learn how to build an ATS-ready resume in 4–5 powerful steps.'],
              ['🎯', 'Placement Guidance Sessions', 'Interview preparation tips and career advice that follow course completion.'],
              ['🌐', 'Digital Presence Mastery', 'Build your personal brand online. For registered students after training.'],
            ].map(([icon, title, text]) => (
              <div className="is-card" key={title}>
                <div className="num" aria-hidden="true">{icon}</div>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
          <div className="is-actions" style={{ justifyContent: 'center' }}>
            <a className="is-btn is-btn-blue" href="https://whatsapp.com/channel/0029VaLkBaU3LdQdb07EJs2D" target="_blank" rel="noopener noreferrer">Get webinar updates on WhatsApp ↗</a>
          </div>
        </div>
      </section>

      <CtaBand title={<>Bring a workshop <em>to your campus.</em></>} message="Hello InfySkill Team, I would like to book a workshop for our college." />
    </Page>
  );
}
