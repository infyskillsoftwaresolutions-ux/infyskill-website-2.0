import type { Metadata } from 'next';
import Link from 'next/link';
import { CourseCard, CtaBand, Faq, Page, PageHero, SectionHead } from '@/components/blocks';
import { courseTracks } from '@/lib/courses';

export const metadata: Metadata = {
  title: 'InfySkill Academy — live online courses',
  description: '15 live online courses in AI, data, software, web and cloud. 2–3 months, English and Telugu, new batch every month, 1-year LMS access, certificate and internship opportunity.',
};

const includes: [string, string][] = [
  ['🎙️', 'Live online classes with expert trainers'],
  ['🗣️', 'Taught in English & Telugu'],
  ['📅', 'New batch every month (1st or 2nd week)'],
  ['⏱️', '2–3 months per course'],
  ['💻', '1 year of access to our LMS'],
  ['💬', 'Doubt sessions, WhatsApp groups & mentor calls'],
  ['📜', 'Course certificate on completion'],
  ['🛠️', 'Internship opportunity for selected students'],
  ['🎯', 'Resume, mock interviews & job links'],
];

// TODO: confirm whether classes are recorded on the LMS.
const faqs: [string, string][] = [
  ['Who can join?', 'Any college student from 1st year to final year, and fresh graduates.'],
  ['When do batches start?', 'A new batch of every course starts in the first or second week of each month.'],
  ['What are the fees?', 'Fees depend on the course. Book a free counselling call or WhatsApp us for the current fee and next batch date.'],
  ['Do I get a certificate?', 'Yes. You receive a course certificate when you complete the course.'],
  ['Is the internship guaranteed?', 'Internships are offered to selected and interested students, based on their performance and interest.'],
  ['Which language is used?', 'Classes are taught in English and Telugu.'],
];

export default function AcademyPage() {
  return (
    <Page>
      <PageHero
        eyebrow="InfySkill Academy"
        title={<>Live online courses that make you <em>job-ready.</em></>}
        lead="15 courses in AI, data, software, web and cloud. Learn live with expert trainers in English and Telugu, practise on real projects, and get support for a full year."
        image="/images/events/vignan-data-science-workshop-auditorium.jpg"
        imageAlt="Students learning data science on their laptops at an InfySkill workshop"
        imagePosition="50% 80%"
        actions={
          <>
            <Link className="is-btn is-btn-blue" href="/contact?topic=Free counselling call">Book a free counselling call →</Link>
            <Link className="is-btn is-btn-line" href="#courses">See all courses</Link>
          </>
        }
      >
        <div className="is-pills">
          <span>New batch every month</span>
          <span>2–3 months</span>
          <span>1-year LMS access</span>
          <span>Certificate</span>
        </div>
      </PageHero>

      <section className="is-section soft">
        <div className="is-wrap">
          <SectionHead center eyebrow="How every course works" title={<>Everything you need, <em>in every course.</em></>} />
          <div className="is-includes">
            {includes.map(([icon, text]) => (
              <div key={text}><i aria-hidden="true">{icon}</i>{text}</div>
            ))}
          </div>
        </div>
      </section>

      <section className="is-section" id="courses">
        <div className="is-wrap">
          <SectionHead eyebrow="Our courses" title={<>15 courses. <em>Two tracks.</em></>} sub="Not sure which one is right for you? Book a free counselling call and we'll suggest a roadmap." />
          {courseTracks.map(track => (
            <div key={track.id} style={{ marginBottom: 56 }} id={track.id}>
              <div className="is-track-title">
                <h3>{track.title}</h3>
                <span>{track.courses.length} courses</span>
              </div>
              <div className="is-grid-3">
                {track.courses.map(c => <CourseCard key={c.title} {...c} />)}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="is-section soft">
        <div className="is-wrap">
          <SectionHead center eyebrow="Also from the Academy" title={<>More ways <em>to learn.</em></>} />
          <div className="is-grid-3">
            <Link className="is-card" href="/workshops">
              <h3>Workshops &amp; webinars</h3>
              <p>Short, hands-on sessions on trending topics, at colleges and online.</p>
              <p className="is-link" style={{ marginTop: 14 }}>See workshops →</p>
            </Link>
            <Link className="is-card" href="/projects">
              <h3>Final-year projects</h3>
              <p>Guidance from idea to viva, with 970+ project titles across domains.</p>
              <p className="is-link" style={{ marginTop: 14 }}>Get project help →</p>
            </Link>
            <Link className="is-card" href="/students">
              <h3>Internships</h3>
              <p>2–6 month internships with InfySkill Software Solutions for selected students.</p>
              <p className="is-link" style={{ marginTop: 14 }}>Learn more →</p>
            </Link>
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
        eyebrow="Find the right course"
        title={<>Not sure where to start? <em>Let&apos;s talk.</em></>}
        sub="Book a free counselling call. We'll understand your interests and suggest the right course."
        primary={{ label: 'Book a free call →', href: '/contact?topic=Free counselling call' }}
        message="Hello InfySkill Team, I would like help choosing a course."
      />
    </Page>
  );
}
