import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { CtaBand, Page, PageHero, Photo, SectionHead, StatsBar } from '@/components/blocks';
import { RecognitionLogos } from '@/components/Testimonials';

export const metadata: Metadata = {
  title: 'About us — our story, mission and team',
  description: 'InfySkill EduTech Pvt. Ltd. helps students become job-ready before they graduate. Our story, mission, vision, journey and leadership.',
};

// TODO: confirm 2024–2025 milestones with the team.
const timeline = [
  ['Nov 2022', 'The first chapter', 'Started as MSP EduTech and trained our first 500+ students.'],
  ['Apr 2023', 'InfySkill is born', 'Registered as InfySkill EduTech Pvt. Ltd. under MCA.'],
  ['2024', 'Growing our impact', 'ISO certification, more college partnerships, internships and placements.'],
  ['2025', 'Skills to careers', 'Courses, projects, resume building and interview support brought together.'],
  ['2026', 'Our own platforms', 'Launched InfyTrak for placement assessment and InfyQuiz, live since 19 Oct 2026.'],
  ['Today', '15,000+ students', '20+ partner colleges and 5,000+ students placed.'],
  ['Beyond', 'Start even earlier', 'AI fundamentals and 21st-century skills for school students.'],
];

const different: [string, string][] = [
  ['We start in 1st year', 'Not just a few weeks before placements.'],
  ['Personal roadmaps', "Every student's plan is based on their interests and strengths."],
  ['Live, bilingual training', 'Expert trainers teaching in English and Telugu.'],
  ['Real internships', 'Selected students work on client projects through InfySkill Software Solutions.'],
  ['Our own platforms', 'InfyTrak and InfyQuiz to practise and measure progress.'],
];

export default function AboutPage() {
  return (
    <Page>
      <PageHero
        eyebrow="About InfySkill"
        title={<>We help students become <em>job-ready</em> before they graduate.</>}
        lead="Today every student needs more than one skill. InfySkill EduTech Pvt. Ltd. helps students build those skills during their college years, gain real experience and walk into placements with confidence."
        image="/images/events/vignan-group-photo-auditorium-2.jpg"
        imageAlt="InfySkill team with a large group of students after a campus programme"
        actions={
          <>
            <Link className="is-btn is-btn-blue" href="/academy">Explore courses →</Link>
            <Link className="is-btn is-btn-line" href="/contact">Contact us</Link>
          </>
        }
      />
      <StatsBar />

      <section className="is-section">
        <div className="is-wrap is-split">
          <Photo src="/images/events/students-group-photo.jpg" alt="A large group of students with the InfySkill team at a partner college" position="center 62%" />
          <div>
            <span className="is-eyebrow">Our story</span>
            <h2 className="is-h2" style={{ marginTop: 16 }}>Why <em>we started.</em></h2>
            <p className="is-sub" style={{ marginTop: 16 }}>
              We saw a gap between what colleges teach and what companies expect. Talented students were graduating without practical skills, project experience or interview practice.
            </p>
            <p className="is-sub" style={{ marginTop: 14 }}>
              We started in November 2022 as MSP EduTech with a simple goal: help students get job-ready before they graduate. In April 2023 we became InfySkill EduTech Pvt. Ltd., and since then we have trained more than 15,000 students with over 20 partner colleges.
            </p>
          </div>
        </div>
      </section>

      <section className="is-section soft">
        <div className="is-wrap is-mv">
          <div className="is-card">
            <span className="is-eyebrow">Our mission</span>
            <h3>Skills, experience and guidance for every student.</h3>
            <p>Give every student practical, industry-relevant skills, real project experience and the guidance they need to get placed, on campus or off campus.</p>
          </div>
          <div className="is-card">
            <span className="is-eyebrow">Our vision</span>
            <h3>The most trusted bridge from college to career.</h3>
            <p>Become India&apos;s most trusted bridge between college learning and real careers, starting with students as early as their first year.</p>
          </div>
        </div>
      </section>

      <section className="is-section">
        <div className="is-wrap">
          <SectionHead center eyebrow="Our journey" title={<>Small beginnings. <em>Steady growth.</em></>} />
          <ol className="is-journey is-milestones">
            {timeline.map(([year, title, text]) => (
              <li className={`is-jstep${year === 'Today' ? ' now' : ''}${year === 'Beyond' ? ' next' : ''}`} key={year}>
                <span className="k">{year}</span>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="is-section soft">
        <div className="is-wrap">
          <SectionHead center eyebrow="What makes us different" title={<>More than <em>a training institute.</em></>} />
          <div className="is-grid-3">
            {different.map(([title, text], i) => (
              <div className="is-card" key={title}>
                <div className="num">{i + 1}</div>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
            <div className="is-card" style={{ background: 'var(--is-blue-soft)', borderColor: 'transparent' }}>
              <div className="num" style={{ background: '#fff' }}>+</div>
              <h3>Our group</h3>
              <p>
                <b>InfySkill EduTech Pvt. Ltd.</b> for training and products, and <b>InfySkill Software Solutions</b> for software services, where our interns work.
              </p>
              <a className="is-link" href="https://infyskill.com" target="_blank" rel="noopener noreferrer" style={{ display: 'inline-block', marginTop: 8, padding: '6px 0' }}>infyskill.com ↗</a>
            </div>
          </div>
        </div>
      </section>

      <section className="is-section">
        <div className="is-wrap">
          <SectionHead center eyebrow="Leadership" title={<>The people <em>behind InfySkill.</em></>} />
          <div className="is-team">
            <div className="is-person">
              <div className="ph"><Image src="/images/simhaReddy.jpeg" alt="V. Samara Simha Reddy" fill sizes="(max-width: 1080px) 100vw, 200px" style={{ objectFit: 'cover', objectPosition: 'center 12%' }} /></div>
              <div>
                <h3>V. Samara Simha Reddy</h3>
                <p className="role">Director &amp; CEO</p>
                <blockquote>“Our vision was simple: help students get job-ready before they graduate. We fill the gap between what colleges teach and what companies expect.”</blockquote>
              </div>
            </div>
            <div className="is-person">
              <div className="ph"><Image src="/images/ganagalla-pravallika.jpg" alt="Ganagalla Pravallika" fill sizes="(max-width: 1080px) 100vw, 200px" style={{ objectFit: 'cover', objectPosition: 'center 15%' }} /></div>
              <div>
                <h3>Ganagalla Pravallika</h3>
                <p className="role">Director &amp; CTO</p>
                <blockquote>Leads technology at InfySkill, building the platforms behind our training, from the learning portal and free student tools to InfyTrak and InfyQuiz, so every student gets a smooth, reliable learning experience.</blockquote>
              </div>
            </div>
            <div className="is-person">
              <div className="ph"><Image src="/images/narasimha-varma.jpeg" alt="Mr. Narasimha Varma" fill sizes="(max-width: 1080px) 100vw, 200px" style={{ objectFit: 'cover', objectPosition: 'center 8%' }} /></div>
              <div>
                <h3>Mr. Narasimha Varma</h3>
                <p className="role">Chief Marketing Officer (CMO)</p>
                <blockquote>Leads InfySkill&apos;s marketing and outreach, helping more students and colleges discover practical, career-focused learning.</blockquote>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="is-section soft">
        <div className="is-wrap">
          <SectionHead center eyebrow="Recognitions" title={<>Registered, certified <em>and trusted.</em></>} />
          <RecognitionLogos />
        </div>
      </section>

      <section className="is-section">
        <div className="is-wrap">
          <SectionHead center eyebrow="Gallery" title={<>Moments from <em>our campuses.</em></>} />
          <div className="is-grid-3">
            {['events/vignan-group-photo-conference.jpg', 'events/vignan-certificate-of-excellence-award.jpg', 'events/vignan-certificates-of-appreciation.jpg', 'image04.jpg', 'image22.jpg', 'image09.jpg'].map(file => (
              <Photo key={file} src={`/images/${file}`} alt="InfySkill event at a partner college" className="is-photo gal" sizes="(max-width: 720px) 100vw, 400px" />
            ))}
          </div>
        </div>
      </section>

      <CtaBand eyebrow="Your next chapter" title={<>Let&apos;s build your future <em>together.</em></>} sub="Find your course, or talk to our team about your goals." primary={{ label: 'Explore courses →', href: '/academy' }} message="Hello InfySkill Team, I would like to know more about InfySkill." />
    </Page>
  );
}
