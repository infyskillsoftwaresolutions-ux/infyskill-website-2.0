import Image from 'next/image';
import Link from 'next/link';
import { CompanyLogos, CourseCard, CtaBand, EventGallery, Journey, Page, SectionHead, StatsBar, Why } from '@/components/blocks';
import { allCourses } from '@/lib/courses';
import { RecognitionLogos } from '@/components/Testimonials';
import { GoogleBadge, GoogleRatingPanel, GoogleReviewCards } from '@/components/GoogleReviews';
import { site } from '@/lib/site';

const popular = ['Full Stack Web Development', 'Data Science', 'AI (Generative & Agentic)', 'Programming in Python', 'DSA with Python', 'Cyber Security & Ethical Hacking'];

const why: [string, string, string][] = [
  ['🚀', 'Start early', "We begin in 1st year, so you're strong long before placements."],
  ['🎙️', 'Learn live', 'Real trainers and real-time doubt clearing, in English and Telugu.'],
  ['🛠️', 'Real experience', 'Internship opportunities on live projects, not just certificates.'],
  ['🎯', 'Placement support', 'Mock interviews, resume reviews, job links and referrals.'],
  ['🤝', 'Support that stays', '1 year of LMS access, WhatsApp groups and mentor calls.'],
  ['🏅', 'Recognised', 'ISO certified, DPIIT-recognised startup and MCA-registered company.'],
];

export default function HomePage() {
  return (
    <Page>
      <section className="is-hero">
        <div className="is-wrap is-hero-grid">
          <div>
            <span className="is-eyebrow">● For college students · 1st year to final year</span>
            <h1 className="is-h1">
              Make your <em>college years</em> <span className="is-o">count.</span>
            </h1>
            <p className="is-tagline">
              <span>Learn skills</span>
              <i aria-hidden="true">→</i>
              <span className="b">Get experience</span>
              <i aria-hidden="true">→</i>
              <span className="o">Get placed</span>
            </p>
            <p className="is-lead">
              InfySkill trains college students with live online courses, real internships and placement support, so you are ready for on-campus and off-campus jobs before you graduate.
            </p>
            <div className="is-actions">
              <Link className="is-btn is-btn-blue" href="/contact?topic=Free counselling call">Book a free counselling call →</Link>
              <Link className="is-btn is-btn-line" href="/academy">Explore courses</Link>
            </div>
            <GoogleBadge />
            <div className="is-ticks">
              <span><i>✓</i>Live online classes</span>
              <span><i>✓</i>English &amp; Telugu</span>
              <span><i>✓</i>Free internship for selected students</span>
            </div>
          </div>

          <div className="is-visual">
            <div className="is-visual-photo">
              <Image src="/images/events/vignan-infyskill-session-auditorium.jpg" alt="An InfySkill trainer leading a session for students at Vignan's Institute of Engineering for Women" fill priority sizes="(max-width: 1080px) 100vw, 52vw" style={{ objectFit: 'cover', objectPosition: '12% 70%' }} />
            </div>
            <div className="is-float is-f-quiz" style={{ width: 236 }}>
              <div className="row">
                <span className="is-qlogo" aria-hidden="true">🧭</span>
                <div>
                  <strong>Your roadmap</strong>
                  <small>Built on a free call</small>
                </div>
              </div>
              <div style={{ display: 'grid', gap: 6, fontSize: 13, fontWeight: 700 }}>
                <span>1st yr · Python basics</span>
                <span>2nd yr · Data Science</span>
                <span>3rd yr · Internship</span>
                <span style={{ color: 'var(--is-blue-ink)' }}>Final yr · Placement ✓</span>
              </div>
            </div>
            <div className="is-float is-f-badge">
              <span className="ic" aria-hidden="true">🎓</span>
              <div>
                <b>15,000+ students</b>
                <span>trained since 2022</span>
              </div>
            </div>
            <div className="is-float is-f-trak">
              <span className="ic" aria-hidden="true" style={{ width: 48, height: 48, borderRadius: 14, background: '#e8f7ee', display: 'grid', placeItems: 'center', fontSize: 22 }}>💼</span>
              <div>
                <strong>5,000+ placed</strong>
                <small>On campus &amp; off campus</small>
              </div>
            </div>
          </div>
        </div>
      </section>

      <StatsBar />

      <section className="is-section">
        <div className="is-wrap">
          <SectionHead center eyebrow="Your journey with InfySkill" title={<>From first year to first job, <em>we&apos;re with you.</em></>} sub="Every student today needs more than one skill. We help you build them during college, step by step." />
          <Journey />
          <div className="is-actions" style={{ justifyContent: 'center' }}>
            <Link className="is-btn is-btn-blue" href="/contact?topic=Free counselling call">Get your free roadmap →</Link>
            <Link className="is-btn is-btn-line" href="/students">See the year-by-year plan</Link>
          </div>
        </div>
      </section>

      <section className="is-section soft">
        <div className="is-wrap">
          <SectionHead center eyebrow="What we do" title={<>One company, <em>three ways</em> to help.</>} />
          <div className="is-grid-3">
            {[
              { img: 'events/college-html-javascript-class.jpg', alt: 'Students learning HTML and JavaScript in an InfySkill class', tag: 'For students', title: 'InfySkill Academy', text: 'Live online courses in AI, data, software, web and cloud. New batches every month.', href: '/academy', cta: 'Explore courses' },
              { img: 'events/college-library-whiteboard-session.jpg', alt: 'InfySkill trainer teaching college students at a whiteboard', tag: 'For colleges', title: 'Campus programmes', text: 'CRT, FDPs, workshops, guest lectures, project guidance and assessment for your campus.', href: '/colleges', cta: 'Partner with us' },
              { img: 'events/college-lab-session-projector.jpg', alt: 'Students in a college computer lab session with a projector', tag: 'For institutions', title: 'InfySkill products', text: 'InfyTrak for placement assessment and InfyQuiz for live classroom quizzes.', href: '/products', cta: 'See our products' },
            ].map(p => (
              <Link className="is-svc" href={p.href} key={p.title}>
                <div className="img">
                  <Image src={`/images/${p.img}`} alt={p.alt} fill sizes="(max-width: 720px) 100vw, (max-width: 1080px) 50vw, 400px" style={{ objectFit: 'cover' }} />
                  <span>{p.tag}</span>
                </div>
                <div className="body">
                  <h3>{p.title}</h3>
                  <p>{p.text}</p>
                  <span className="is-link">{p.cta} →</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="is-section">
        <div className="is-wrap">
          <SectionHead eyebrow="InfySkill Academy" title={<>Learn the skills <em>companies hire for.</em></>} sub="15 live online courses. New batches start in the first or second week of every month." />
          <div className="is-grid-3">
            {allCourses.filter(c => popular.includes(c.title)).map(c => <CourseCard key={c.title} {...c} />)}
          </div>
          <div className="is-actions" style={{ justifyContent: 'center' }}>
            <Link className="is-btn is-btn-line" href="/academy">View all 15 courses →</Link>
          </div>
        </div>
      </section>

      <section className="is-section soft">
        <div className="is-wrap">
          <SectionHead center eyebrow="Why InfySkill" title={<>Why students <em>choose us.</em></>} />
          <Why items={why} />
        </div>
      </section>

      <section className="is-section">
        <div className="is-wrap">
          <SectionHead center eyebrow="Student reviews" title={<>In our students&apos; <em>own words.</em></>} sub="Rated 4.7 on Google by our students. Here is what they say." />
          <GoogleRatingPanel />
          <GoogleReviewCards />
          <div className="is-actions" style={{ justifyContent: "center" }}>
            <Link className="is-btn is-btn-line" href="/students#reviews">Read more student reviews →</Link>
          </div>
        </div>
      </section>

      <section className="is-section">
        <div className="is-wrap">
          <div className="is-band">
            <div>
              <span className="is-eyebrow on-white">For colleges</span>
              <h2 className="is-h2" style={{ marginTop: 16 }}>One partner <em>for your campus.</em></h2>
              <p className="is-sub" style={{ marginTop: 14 }}>Training, faculty development and assessment, planned around your students and your academic calendar.</p>
              <div className="is-pills">
                <span>CRT</span><span>FDP</span><span>Workshops</span><span>Guest lectures</span><span>Final-year projects</span><span>Hackathons</span><span>Mock drives</span>
              </div>
              <div className="is-actions">
                <Link className="is-btn is-btn-blue" href="/colleges">See college programmes →</Link>
              </div>
            </div>
            <div className="is-photo" style={{ height: 380, position: 'relative' }}>
              <Image src="/images/events/vignan-group-photo-auditorium-1.jpg" alt="InfySkill team with students after a campus programme" fill sizes="(max-width: 1080px) 100vw, 45vw" style={{ objectFit: 'cover' }} />
            </div>
          </div>
        </div>
      </section>

      <section className="is-section soft">
        <div className="is-wrap">
          <SectionHead center eyebrow="Our products" title={<>Platforms built by InfySkill, <em>used on campus.</em></>} />
          <div className="is-grid-2">
            <article className="is-prod is-trak" style={{ minHeight: 0 }}>
              <span className="badge"><i aria-hidden="true">IT</i>InfyTrak</span>
              <h3>Assess, train and track every student, to placement day.</h3>
              <p>Tests, practice, proctoring, readiness reports and a portal for admins, faculty and students.</p>
              <div className="foot">
                <small>infytrak.infyskill.in</small>
                <Link className="is-btn is-btn-trak is-btn-sm" href="/infytrak">Explore InfyTrak →</Link>
              </div>
            </article>
            <article className="is-prod is-quizc" style={{ minHeight: 0 }}>
              <span className="badge"><i aria-hidden="true">iQ</i>InfyQuiz</span>
              <h3>Create. Host. Learn. Live quizzes for every classroom.</h3>
              <p>Students join with a PIN, free and with no account. Paid plans for institutes.</p>
              <div className="foot">
                <small>{site.infyquizUrl.replace('https://', '')}</small>
                <Link className="is-btn is-btn-quiz is-btn-sm" href="/infyquiz">Explore InfyQuiz →</Link>
              </div>
            </article>
          </div>
        </div>
      </section>

      <section className="is-section">
        <div className="is-wrap">
          <SectionHead center eyebrow="On campus with InfySkill" title={<>Real programmes. <em>Real students.</em></>} sub="A few moments from the talks, workshops and events we have run at partner colleges." />
          <EventGallery
            photos={[
              { src: "/images/events/vignan-entrepreneurship-talk-2023.jpg", caption: "Entrepreneurship talk", place: "Vignan's Institute of Engineering for Women · May 2023" },
              { src: "/images/events/vignan-national-techfest-group-photo.jpg", caption: "National-level techfest", place: "Vignan's Institute of Engineering for Women" },
              { src: "/images/events/vignan-certificate-presentation-stage.jpg", caption: "Certificates for participants", place: "Vignan's Institute of Engineering for Women" },
              { src: "/images/events/college-classroom-interaction.jpg", caption: "Interactive classroom session", place: "Partner college" },
            ]}
          />
        </div>
      </section>

      <CompanyLogos />

      <section className="is-section" style={{ paddingBottom: 0 }}>
        <div className="is-wrap">
          <SectionHead center eyebrow="Recognitions" title={<>Registered, certified <em>and trusted.</em></>} />
          <RecognitionLogos />
        </div>
      </section>

      <CtaBand
        eyebrow="Not sure where to start?"
        title={<>Book a <em>free counselling call.</em></>}
        sub="We'll understand your interests and suggest the right course and roadmap for you."
        primary={{ label: 'Book a free call →', href: '/contact?topic=Free counselling call' }}
        message="Hello InfySkill Team, I would like a free counselling call."
      />
    </Page>
  );
}
