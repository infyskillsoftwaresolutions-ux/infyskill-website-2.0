import type { Metadata } from 'next';
import Link from 'next/link';
import { CtaBand, Page } from '@/components/blocks';
import GuideHub from '@/components/guides/GuideHub';
import HeroVisual from '@/components/guides/HeroVisual';
import { guides } from '@/content/guides';
import { categories, toCard } from '@/lib/guides';
import { site } from '@/lib/site';

const title = 'Career Roadmaps, Exam Patterns & Certification Guides';
const description = 'Free step-by-step guides for students: career roadmaps, placement exam patterns like TCS NQT, AWS certification roadmaps and DSA plans.';

export const metadata: Metadata = {
  title,
  description,
  openGraph: {
    type: 'website',
    url: '/guides',
    siteName: 'InfySkill',
    locale: 'en_IN',
    title: `${title} | InfySkill`,
    description,
    images: [{ url: '/images/events/vignan-infyskill-session-auditorium.jpg', alt: 'InfySkill session with college students' }],
  },
};

const popular = [
  { label: 'TCS NQT 2026', slug: 'tcs-nqt-exam-pattern' },
  { label: 'Full Stack Roadmap', slug: 'full-stack-developer-roadmap' },
  { label: 'AWS Cloud Practitioner', slug: 'aws-cloud-practitioner-roadmap' },
  { label: 'DSA from scratch', slug: 'dsa-from-scratch' },
];

type Step = [string, string];
const years: { title: string; steps: Step[] }[] = [
  { title: '1st year', steps: [['Learn one programming language well', '/academy'], ['Explore career paths', '/guides/data-analyst-roadmap'], ['Build a daily coding habit', '/code-editor']] },
  { title: '2nd year', steps: [['DSA from scratch', '/guides/dsa-from-scratch'], ['Choose a career roadmap', '/guides/full-stack-developer-roadmap'], ['Get your first certification', '/guides/aws-cloud-practitioner-roadmap']] },
  { title: '3rd year', steps: [['Projects & internships', '/internships'], ['Start aptitude preparation', '/guides/tcs-nqt-exam-pattern'], ['Resume & portfolio', '/resume-builder']] },
  { title: 'Final year', steps: [['Company exam patterns', '/guides?type=exam#all'], ['Mock tests on InfyQuiz', site.infyquizUrl], ['Interview preparation', '/contact?topic=Free counselling call']] },
];

function Featured() {
  const list = guides.filter(g => g.featured);
  const [main, ...side] = list;
  if (!main) return null;
  const phases = main.sections.find(s => s.type === 'roadmap');
  return (
    <section className="gd-sec">
      <div className="is-wrap">
        <div className="gd-sh"><h2>Featured guides</h2></div>
        <div className="gd-feat">
          <Link className="gd-fbig" href={`/guides/${main.slug}`}>
            {phases?.type === 'roadmap' && (
              <div className="gd-fsteps" aria-hidden="true">
                {phases.phases.slice(0, 3).map((p, i) => <div key={p.title}>{i + 1}. {p.title}</div>)}
              </div>
            )}
            <span className="gd-chip">{categories[main.category].icon} {categories[main.category].label}{main.duration ? ` · ${main.duration}` : ''}</span>
            <h3>{main.title.split(':')[0]}</h3>
            <p>{main.summary}</p>
            <span className="gd-fbtn">{main.category === 'roadmap' ? 'Start the roadmap →' : 'Read the guide →'}</span>
          </Link>
          <div className="gd-fside">
            {side.slice(0, 4).map(g => (
              <Link key={g.slug} className={`gd-mini t-${g.category}`} href={`/guides/${g.slug}`}>
                <i aria-hidden="true">{categories[g.category].icon}</i>
                <span>
                  <b>{g.title.split(':')[0]}</b>
                  <small>{categories[g.category].label}{g.duration ? ` · ${g.duration}` : ''} · {g.level}</small>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

const jsonLd = [
  {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${site.url}/guides`,
    url: `${site.url}/guides`,
    name: title,
    description,
    isPartOf: { '@type': 'WebSite', name: site.name, url: site.url },
    publisher: { '@id': `${site.url}/#organization` },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: guides.length,
      itemListElement: guides.map((g, i) => ({ '@type': 'ListItem', position: i + 1, url: `${site.url}/guides/${g.slug}`, name: g.title })),
    },
  },
  {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: site.url },
      { '@type': 'ListItem', position: 2, name: 'Guides', item: `${site.url}/guides` },
    ],
  },
];

export default function GuidesPage() {
  return (
    <Page>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <GuideHub guides={guides.map(toCard)} popular={popular} featured={<Featured />} visual={<HeroVisual />} />

      <section className="gd-sec">
        <div className="is-wrap">
          <div className="gd-sh"><h2>Not sure where to start? Pick your year</h2></div>
          <div className="gd-years">
            {years.map(y => (
              <div className="gd-yr" key={y.title}>
                <b>{y.title}</b>
                <ul>
                  {y.steps.map(([label, href]) => (
                    <li key={label}>
                      {href.startsWith('http') ? <a href={href} target="_blank" rel="noopener noreferrer">{label}</a> : <Link href={href}>{label}</Link>}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CtaBand
        eyebrow="Learn with a mentor"
        title={<>Want a trainer to guide you <em>through it?</em></>}
        sub="Join a live InfySkill batch and follow the roadmap with mentors, projects and doubt sessions. Book a free counselling call to find your path."
        primary={{ label: 'Book a free counselling call →', href: '/contact?topic=Free counselling call' }}
        message="Hello InfySkill Team, I read your guides and would like help choosing a career roadmap."
      />
    </Page>
  );
}
