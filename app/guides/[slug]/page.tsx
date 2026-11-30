import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Page } from '@/components/blocks';
import GuideCardLink from '@/components/guides/GuideCardLink';
import GuideShare from '@/components/guides/GuideShare';
import GuideToc from '@/components/guides/GuideToc';
import RoadmapTimeline from '@/components/guides/RoadmapTimeline';
import SyllabusTabs from '@/components/guides/SyllabusTabs';
import { getGuide, guides } from '@/content/guides';
import { categories, formatDate, toCard, type Section } from '@/lib/guides';
import { site, whatsappLink } from '@/lib/site';

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return guides.map(g => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const guide = getGuide((await params).slug);
  if (!guide) return {};
  return {
    title: guide.title,
    description: guide.description,
    keywords: guide.keywords,
    // A page-level openGraph replaces the site default entirely, so site name and image are repeated here.
    openGraph: {
      type: 'article',
      url: `/guides/${guide.slug}`,
      siteName: 'InfySkill',
      locale: 'en_IN',
      title: guide.title,
      description: guide.description,
      modifiedTime: guide.updated,
      images: [{ url: '/images/events/vignan-infyskill-session-auditorium.jpg', alt: 'InfySkill session with college students' }],
    },
  };
}

function SectionBody({ section, slug }: { section: Section; slug: string }) {
  switch (section.type) {
    case 'roadmap':
      return <RoadmapTimeline slug={slug} phases={section.phases} />;
    case 'pattern':
      return (
        <>
          {section.note && <p className="gd-note">ℹ️ {section.note}</p>}
          <div className="gd-tablewrap">
            <table className="gd-table">
              <thead>
                <tr>{section.columns.map(c => <th key={c} scope="col">{c}</th>)}</tr>
              </thead>
              {section.groups.map(g => (
                <tbody key={g.name}>
                  <tr className="grp"><th colSpan={4} scope="colgroup">{g.name}</th></tr>
                  {g.rows.map(r => (
                    <tr key={r[0]}>
                      <th scope="row">{r[0]}</th>
                      <td>{r[1]}</td>
                      <td>{r[2]}</td>
                      <td><span className={`gd-diff ${/hard/i.test(r[3]) ? 'hard' : /medium/i.test(r[3]) && !/easy/i.test(r[3]) ? 'med' : ''}`}>{r[3]}</span></td>
                    </tr>
                  ))}
                </tbody>
              ))}
            </table>
          </div>
        </>
      );
    case 'syllabus':
      return <SyllabusTabs tabs={section.tabs} />;
    case 'weights':
      return (
        <>
          {section.note && <p className="gd-note">ℹ️ {section.note}</p>}
          <div className="gd-weights">
            {section.items.map(item => (
              <div key={item.name} className="gd-weight">
                <div className="top"><b>{item.name}</b><span>{item.label ?? `${item.percent}%`}</span></div>
                <div className="gd-bar"><i style={{ width: `${item.percent * 2.5}%` }} /></div>
                <p>{item.topics}</p>
              </div>
            ))}
          </div>
        </>
      );
    case 'plan':
      return (
        <div className="gd-plan">
          {section.steps.map(([label, text]) => (
            <div key={label}><b>{label}</b><p>{text}</p></div>
          ))}
        </div>
      );
    case 'text':
      return (
        <div className="gd-text">
          {section.paragraphs?.map(p => <p key={p}>{p}</p>)}
          {section.bullets && <ul>{section.bullets.map(b => <li key={b}>{b}</li>)}</ul>}
        </div>
      );
  }
}

export default async function GuidePage({ params }: Props) {
  const guide = getGuide((await params).slug);
  if (!guide) notFound();

  const cat = categories[guide.category];
  const url = `${site.url}/guides/${guide.slug}`;
  const related = (guide.related ?? []).map(getGuide).filter(g => g !== undefined);
  const toc: [string, string][] = [
    ['before', 'Before you start'],
    ...guide.sections.map((s): [string, string] => [s.id, s.title]),
    ...(guide.mistakes?.length ? [['mistakes', 'Common mistakes'] as [string, string]] : []),
    ['faqs', 'FAQs'],
  ];

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: guide.title,
      description: guide.description,
      dateModified: guide.updated,
      mainEntityOfPage: url,
      author: { '@type': 'Organization', name: site.legalName, url: site.url },
      publisher: { '@id': `${site.url}/#organization` },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: guide.faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Guides', item: `${site.url}/guides` },
        { '@type': 'ListItem', position: 2, name: guide.title, item: url },
      ],
    },
  ];

  return (
    <Page>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <article className={`gd-article t-${guide.category}`}>
        <header className="gd-top">
          <div className="is-wrap">
            <nav className="gd-crumb" aria-label="Breadcrumb">
              <Link href="/guides">Guides</Link><span aria-hidden="true">›</span>
              <span>{cat.plural}</span><span aria-hidden="true">›</span>
              <b aria-current="page">{guide.cardTitle.replace('\n', ' ')}</b>
            </nav>
            <div className="gd-tags">
              <span className={`gd-chip c-${guide.category}`}>{cat.icon} {cat.label}</span>
              {!guide.verified && <span className="gd-chip plain">✅ Updated {formatDate(guide.updated, true)}</span>}
            </div>
            <h1>{guide.title}</h1>
            <p className="gd-lead">{guide.summary}</p>
            {guide.verified && (
              <p className="gd-verified">
                ✅ <b>Last checked: {formatDate(guide.verified.date)}</b> <span>against the {guide.verified.against}. Always confirm on the official page before you apply or book.</span>
              </p>
            )}
            <dl className="gd-facts">
              {guide.facts.map(([k, v]) => (
                <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
              ))}
            </dl>
            <p className="gd-by"><span className="gd-av" aria-hidden="true">IS</span><span>Written by <b>InfySkill Trainer Team</b> · {guide.readMinutes} min read</span></p>
          </div>
        </header>

        <div className="is-wrap gd-lay">
          <GuideToc items={toc} />

          <div className="gd-body">
            <section id="before" className="gd-box">
              <h2>Before you start</h2>
              <div className="gd-who">
                <div><b>👤 Who is this for</b>{guide.before.who}</div>
                <div><b>🧩 Prerequisites</b>{guide.before.prerequisites}</div>
              </div>
            </section>

            {guide.sections.map(s => (
              <section key={s.id} id={s.id} className="gd-part">
                <h2>{s.title}</h2>
                <SectionBody section={s} slug={guide.slug} />
              </section>
            ))}

            {guide.mistakes?.length ? (
              <section id="mistakes" className="gd-part">
                <h2>Common mistakes</h2>
                <ul className="gd-mist">{guide.mistakes.map(m => <li key={m}>{m}</li>)}</ul>
              </section>
            ) : null}

            <section id="faqs" className="gd-part">
              <h2>FAQs</h2>
              <div className="is-faq gd-faq">
                {guide.faqs.map(([q, a]) => (
                  <details key={q}><summary>{q}</summary><p>{a}</p></details>
                ))}
              </div>
            </section>

            {guide.sources?.length ? (
              <section className="gd-sources">
                <b>Official sources</b>
                <ul>{guide.sources.map(s => <li key={s.href}><a href={s.href} target="_blank" rel="noopener noreferrer">{s.label} ↗</a></li>)}</ul>
              </section>
            ) : null}
          </div>

          <aside className="gd-aside" aria-label="Next steps">
            {guide.quiz && (
              <div className="gd-ac quiz">
                <span className="gd-chip">⚡ InfyQuiz</span>
                <h3>{guide.quiz.title}</h3>
                <p>{guide.quiz.text}</p>
                <a className="is-btn is-btn-sm" href={site.infyquizUrl} target="_blank" rel="noopener noreferrer">Open InfyQuiz →</a>
              </div>
            )}
            {guide.course && (
              <div className="gd-ac dark">
                <span className="gd-chip">🎓 InfySkill Academy</span>
                <h3>{guide.course.title} course</h3>
                <p>{guide.course.text}</p>
                <a className="is-btn is-btn-sm" href={whatsappLink(`Hello InfySkill Team, I read the "${guide.title}" guide and I'm interested in the ${guide.course.title} course. Please share the next batch date and fee.`)} target="_blank" rel="noopener noreferrer">Enquire on WhatsApp →</a>
                <Link className="gd-ac-link" href="/academy">See all courses</Link>
              </div>
            )}
            <GuideShare title={guide.title} url={url} />
          </aside>
        </div>

        {related.length > 0 && (
          <section className="gd-sec gd-related">
            <div className="is-wrap">
              <div className="gd-sh"><h2>Related guides</h2><Link className="is-link" href="/guides">All guides →</Link></div>
              <div className="gd-grid">{related.slice(0, 3).map(g => <GuideCardLink key={g.slug} guide={toCard(g)} />)}</div>
            </div>
          </section>
        )}
      </article>
    </Page>
  );
}
