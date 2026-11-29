import type { Metadata } from 'next';
import Link from 'next/link';
import { CtaBand, EventGallery, Faq, Page, PageHero, SectionHead, StatsBar } from '@/components/blocks';

export const metadata: Metadata = {
  title: 'For colleges — CRT, FDP, workshops & more',
  description: 'InfySkill partners with colleges for CRT, FDPs, workshops, guest lectures, final-year project guidance, internships, hackathons, value-added courses, mock drives and assessment platforms.',
};

const services = [
  { icon: '🎯', title: 'Campus Recruitment Training (CRT)', who: 'Pre-final & final years', text: 'Aptitude, reasoning, verbal, technical, coding and interview preparation for placement drives.', href: '/academy/crt' },
  { icon: '👩‍🏫', title: 'Faculty Development Programmes', who: 'Faculty', text: 'Hands-on FDPs on AI, data science, full stack, cloud and more.', href: '/academy/fdp' },
  { icon: '🛠️', title: 'Workshops & bootcamps', who: 'All years', text: 'Practical sessions where students build something real.', href: '/workshops' },
  { icon: '🎤', title: 'Guest lectures & expert talks', who: 'All years', text: 'Industry experts on careers, trends and technologies.' },
  { icon: '📘', title: 'Final-year project guidance', who: 'Final years', text: 'Department-wise support from idea to documentation and viva.', href: '/projects' },
  { icon: '💼', title: 'Internship programmes', who: '2nd–4th years', text: 'Real project experience through InfySkill Software Solutions.' },
  { icon: '🏆', title: 'Hackathons & coding contests', who: 'All years', text: 'Competitive events that build skills, teamwork and confidence.' },
  { icon: '📜', title: 'Value-added & certification courses', who: 'All years', text: 'Our 15 courses delivered to your students, on campus or online.', href: '/academy' },
  { icon: '🧑‍💼', title: 'Mock placement drives', who: 'Final years', text: 'Company-style tests and interviews before the real drives.' },
  { icon: '📊', title: 'InfyTrak & InfyQuiz', who: 'Placement cell & faculty', text: 'Assessment, readiness reports and live classroom quizzes.', href: '/products' },
];

const plan: [string, string, string[]][] = [
  ['1st year', 'Foundations', ['Programming basics', 'Workshops', 'Career awareness talks']],
  ['2nd year', 'Skills', ['Skill courses', 'Mini projects', 'Coding practice']],
  ['3rd year', 'Experience', ['Advanced courses', 'Internships', 'Aptitude training']],
  ['Final year', 'Placements', ['CRT & mock drives', 'Final-year projects', 'Placement support']],
];

const faqs: [string, string][] = [
  ['Can we start with a single programme?', 'Yes. Many colleges start with one workshop, CRT or an InfyTrak diagnostic and add more over time.'],
  ['How is the syllabus decided?', 'We prepare the table of contents based on your requirements and the duration you give us.'],
  ['Online or on campus?', 'Both. Our trainers come to your campus, and online sessions can be added for practice and revision.'],
  ['How is pricing decided?', 'Based on the programme, number of students and duration. We send a clear proposal after our first meeting.'],
];

export default function CollegesPage() {
  return (
    <Page>
      <PageHero
        eyebrow="For colleges & placement cells"
        title={<>Better-prepared students. <em>Better placement results.</em></>}
        lead="InfySkill partners with colleges to train students from 1st year to final year, upskill faculty and measure placement readiness, all with one partner."
        image="/images/image18.jpg"
        imageAlt="InfySkill team with faculty at a partner college"
        actions={
          <>
            <Link className="is-btn is-btn-blue" href="/contact?topic=College partnership">Book a meeting →</Link>
            <Link className="is-btn is-btn-line" href="#services">See all programmes</Link>
          </>
        }
      />
      <StatsBar />

      <section className="is-section" id="services">
        <div className="is-wrap">
          <SectionHead center eyebrow="What we offer" title={<>Ten ways we support <em>your campus.</em></>} sub="Every programme's syllabus and duration is planned around your requirements." />
          <div className="is-grid-3">
            {services.map(s => {
              const body = (
                <>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                    <span style={{ width: 48, height: 48, borderRadius: 14, background: 'var(--is-blue-soft)', display: 'grid', placeItems: 'center', fontSize: 22 }} aria-hidden="true">{s.icon}</span>
                    <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--is-muted)', background: 'var(--is-soft)', padding: '5px 10px', borderRadius: 8 }}>{s.who}</span>
                  </div>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                  {s.href && <p className="is-link" style={{ marginTop: 14 }}>Learn more →</p>}
                </>
              );
              return s.href ? (
                <Link className="is-card" href={s.href} key={s.title}>{body}</Link>
              ) : (
                <div className="is-card" key={s.title}>{body}</div>
              );
            })}
            <Link className="is-card" href="/contact?topic=College partnership" style={{ background: 'var(--is-blue-ink)', color: '#fff', borderColor: 'transparent', display: 'grid', alignContent: 'center' }}>
              <h3 style={{ color: '#fff' }}>Need something else?</h3>
              <p style={{ color: 'rgba(255,255,255,.92)' }}>Tell us what your students need and we&apos;ll design a programme.</p>
              <p style={{ marginTop: 14, fontWeight: 700, color: '#fff' }}>Talk to us →</p>
            </Link>
          </div>
        </div>
      </section>

      <section className="is-section soft">
        <div className="is-wrap">
          <SectionHead center eyebrow="How we work with colleges" title={<>Simple, clear and <em>measurable.</em></>} />
          <div className="is-proc">
            {[
              ['Meet', 'We understand your students, departments and goals.'],
              ['Plan', 'We share a custom syllabus, schedule and proposal.'],
              ['Deliver', 'Our trainers run the programme on campus or online.'],
              ['Measure', 'Tests and InfyTrak reports show progress.'],
              ['Review', 'We share results and plan the next step.'],
            ].map(([title, text], i) => (
              <div className="is-card" key={title}>
                <div className="num">{i + 1}</div>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="is-section">
        <div className="is-wrap">
          <SectionHead center eyebrow="A 4-year plan" title={<>Support for students <em>in every year.</em></>} />
          <div className="is-years">
            {plan.map(([year, title, items]) => (
              <div className="is-year" key={year}>
                <div className="hd"><small>{year}</small><h3>{title}</h3></div>
                <ul>{items.map(i => <li key={i}>{i}</li>)}</ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="is-section soft">
        <div className="is-wrap">
          <SectionHead center eyebrow="From our campus programmes" title={<>Trainers in the room, <em>students at work.</em></>} />
          <div className="three-wrap">
            <EventGallery
              photos={[
                { src: "/images/image06.jpg", caption: "Technical session in the auditorium", place: "Partner college" },
                { src: "/images/image08.jpg", caption: "Hands-on lab training", place: "Partner college" },
                { src: "/images/image15.jpg", caption: "Coding practice in the lab", place: "Partner college" },
              ]}
            />
          </div>
        </div>
      </section>

      {/* Partner colleges section intentionally hidden until real names and logos are shared. */}

      <section className="is-section">
        <div className="is-wrap">
          <SectionHead center eyebrow="Questions" title="Frequently asked questions" />
          <Faq items={faqs} />
        </div>
      </section>

      <CtaBand eyebrow="Let's plan together" title={<>Let&apos;s plan a programme <em>for your students.</em></>} primary={{ label: 'Book a meeting →', href: '/contact?topic=College partnership' }} />
    </Page>
  );
}
