import type { Metadata } from 'next';
import Link from 'next/link';
import { CtaBand, Faq, Page, PageHero, Photo, SectionHead, Why } from '@/components/blocks';
import { site } from '@/lib/site';
import Testimonials from '@/components/Testimonials';
import { GoogleRatingPanel, GoogleReviewCards } from '@/components/GoogleReviews';

export const metadata: Metadata = {
  title: 'For students — your roadmap from first year to first job',
  description: 'Free counselling, a personal roadmap, live courses, internships with InfySkill Software Solutions and placement support for on-campus and off-campus jobs.',
};

const years: [string, string, string[]][] = [
  ['1st year', 'Discover & build foundations', ['Free counselling and personal roadmap', 'Programming basics in Python or Java', 'Workshops to explore different fields']],
  ['2nd year', 'Pick your path', ['A specialisation: AI, data, web, cloud or security', 'Mini projects', 'Regular coding practice']],
  ['3rd year', 'Get experience', ['Advanced course in your field', 'Internship with InfySkill Software Solutions (selected students)', 'Build your portfolio and GitHub']],
  ['Final year', 'Get placed', ['DSA and aptitude preparation', 'Final-year project guidance', 'Resume building and mock interviews', 'On-campus and off-campus drives']],
];

const placement: [string, string, string][] = [
  ['📄', 'Resume building', 'A resume that gets shortlisted, plus our free resume builder.'],
  ['🎤', 'Mock interviews', 'Technical and HR practice with honest feedback.'],
  ['🏫', 'On-campus drives', 'Aptitude, coding and interview prep for your college drives.'],
  ['🔗', 'Off-campus jobs', 'We regularly share job and drive links.'],
  ['🤝', 'Referrals', 'Referrals for selected roles.'],
  ['📊', 'Practice on InfyTrak', 'Tests, coding practice and AI mock interviews.'],
];

const faqs: [string, string][] = [
  ['When can I start?', 'In any year. The earlier you start, the stronger you will be by placement season.'],
  ['Is the counselling call free?', 'Yes. We understand your interests and suggest a course and roadmap at no cost.'],
  ['Which language are classes in?', 'English and Telugu.'],
  ['What does support include?', 'Doubt sessions, WhatsApp groups and mentor calls, with 1 year of LMS access.'],
  ['Who gets an internship?', 'Selected and interested students. Internships run for 2 to 6 months, and both free and paid internships are available. Every intern receives an internship certificate on completion.'],
];

export default function StudentsPage() {
  return (
    <Page>
      <PageHero
        eyebrow="For students"
        title={<>Your roadmap from <em>first year</em> to first job.</>}
        lead="Tell us your interests and we'll help you choose the right skills, learn them live, get real experience and prepare for placements."
        image="/images/image12.jpg"
        imageAlt="Students with InfySkill trainers after a session"
        actions={
          <>
            <Link className="is-btn is-btn-blue" href="/contact?topic=Free counselling call">Book a free counselling call →</Link>
            <Link className="is-btn is-btn-line" href="/academy">Explore courses</Link>
          </>
        }
      />

      <section className="is-section soft">
        <div className="is-wrap">
          <SectionHead center eyebrow="Your roadmap" title={<>What to do <em>in every year</em> of college.</>} sub="Your exact roadmap is built on a free counselling call, based on your interests." />
          <div className="is-years">
            {years.map(([year, title, items]) => (
              <div className="is-year" key={year}>
                <div className="hd"><small>{year}</small><h3>{title}</h3></div>
                <ul>{items.map(i => <li key={i}>{i}</li>)}</ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="is-section">
        <div className="is-wrap">
          <SectionHead center eyebrow="Placement support" title={<>How we help you <em>get placed.</em></>} sub="On campus or off campus, we prepare you for every step of the hiring process." />
          <Why items={placement} />
        </div>
      </section>

      <section className="is-section">
        <div className="is-wrap">
          <div className="is-band">
            <div>
              <span className="is-eyebrow on-white">Internship · InfySkill Software Solutions</span>
              <h2 className="is-h2" style={{ marginTop: 16 }}>Real projects. <em>Real experience.</em></h2>
              <p className="is-sub" style={{ marginTop: 14 }}>
                Selected and interested students join an internship of 2 to 6 months, working as support engineers on real client projects and our own products, and receive an internship certificate on completion.
              </p>
              <div className="is-pills">
                <span>2–6 months</span><span>Free &amp; paid options</span><span>Client projects</span><span>Our own products</span>
              </div>
              <div className="is-actions">
                <a className="is-btn is-btn-line" href="https://infyskill.com" target="_blank" rel="noopener noreferrer">Visit infyskill.com ↗</a>
              </div>
            </div>
            <Photo src="/images/events/vignan-hands-on-lab-session.jpg" alt="Students working on laptops during a hands-on InfySkill session" position="50% 85%" />
          </div>
        </div>
      </section>

      <section className="is-section soft">
        <div className="is-wrap">
          <SectionHead center eyebrow="Free tools" title={<>Open to everyone, <em>no login needed.</em></>} />
          <div className="is-grid-4">
            {[
              ['Free Resume Builder', 'Fill in your details and download a clean PDF resume.', '/resume-builder'],
              ['Portfolio Website Builder', 'Create your own portfolio website with your projects.', '/portfolio-builder'],
              ['Online Code Editor', 'Run Python, Java, C, C++ and JavaScript in your browser.', '/code-editor'],
              ['Join a quiz', 'Enter a room PIN on InfyQuiz. Free for students.', site.infyquizUrl],
            ].map(([title, text, href]) => (
              <Link className="is-card" href={href} key={title}>
                <h3>{title}</h3>
                <p>{text}</p>
                <p className="is-link" style={{ marginTop: 14 }}>Open →</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="is-section soft" id="reviews">
        <div className="is-wrap">
          <SectionHead center eyebrow="Student reviews" title={<>What our students <em>say about us.</em></>} sub="Feedback shared by students after our courses and bootcamps." />
          <GoogleRatingPanel />
          <GoogleReviewCards />
          <div className="gr-more">
            <h3>More feedback from our bootcamps</h3>
            <Testimonials />
          </div>
        </div>
      </section>

      <section className="is-section">
        <div className="is-wrap">
          <SectionHead center eyebrow="Questions" title="Frequently asked questions" />
          <Faq items={faqs} />
        </div>
      </section>

      <CtaBand
        eyebrow="Start today"
        title={<>Get your <em>personal roadmap.</em></>}
        sub="A free call with our team to plan your next step."
        primary={{ label: 'Book a free call →', href: '/contact?topic=Free counselling call' }}
        message="Hello InfySkill Team, I would like a free counselling call and roadmap."
      />
    </Page>
  );
}
