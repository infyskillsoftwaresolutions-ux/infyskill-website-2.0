import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';
import Navbar from './Navbar';
import Footer from './Footer';
import { companies, recognitions, site, stats, whatsappLink } from '@/lib/site';

/** Page shell: header, main landmark, footer. */
export function Page({ children }: { children: ReactNode }) {
  return (
    <div className="is-page">
      <Navbar />
      <main id="main">{children}</main>
      <Footer />
    </div>
  );
}

export function Photo({ src, alt, priority = false, sizes = '(max-width: 1080px) 100vw, 50vw', className = 'is-photo', position = 'center' }: { src: string; alt: string; priority?: boolean; sizes?: string; className?: string; position?: string }) {
  return (
    <div className={className} style={{ position: 'relative' }}>
      <Image src={src} alt={alt} fill sizes={sizes} priority={priority} style={{ objectFit: 'cover', objectPosition: position }} />
    </div>
  );
}

export function SectionHead({ eyebrow, title, sub, center = false }: { eyebrow: string; title: ReactNode; sub?: ReactNode; center?: boolean }) {
  return (
    <div className={`is-head${center ? ' center' : ''}`}>
      <span className="is-eyebrow">{eyebrow}</span>
      <h2 className="is-h2">{title}</h2>
      {sub && <p className="is-sub">{sub}</p>}
    </div>
  );
}

export function PageHero({
  eyebrow,
  title,
  lead,
  actions,
  image,
  imageAlt,
  imagePosition,
  crumb,
  tone,
  aside,
  children,
}: {
  eyebrow: string;
  title: ReactNode;
  lead: ReactNode;
  actions?: ReactNode;
  image?: string;
  imageAlt?: string;
  imagePosition?: string;
  crumb?: [string, string];
  tone?: 'trak' | 'quiz';
  aside?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <section className={`is-phero${tone ? ` ${tone}` : ''}`}>
      <div className="is-wrap is-phero-grid">
        <div>
          {crumb && (
            <nav className="is-crumb" aria-label="Breadcrumb">
              <Link href={crumb[1]}>{crumb[0]}</Link>
              <span aria-hidden="true">/</span>
            </nav>
          )}
          <span className="is-eyebrow">{eyebrow}</span>
          <h1 className="is-h1">{title}</h1>
          <p className="is-lead">{lead}</p>
          {actions && <div className="is-actions">{actions}</div>}
          {children}
        </div>
        {aside ?? (image ? <Photo src={image} alt={imageAlt ?? ''} priority position={imagePosition} /> : null)}
      </div>
    </section>
  );
}

export function StatsBar() {
  return (
    <div className="is-stats">
      <div className="is-wrap">
        {stats.map(stat => (
          <div className="is-stat" key={stat.label}>
            <strong>{stat.value}</strong>
            <span>{stat.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function CompanyLogos() {
  return (
    <div className="is-logos">
      <div className="is-wrap">
        <p>Our learners now work at leading companies</p>
        <div className="is-logo-row">
          {companies.map(([name, file]) => (
            <Image key={name} src={`/images/${file}`} alt={name} width={130} height={44} />
          ))}
        </div>
      </div>
    </div>
  );
}

export function TrustBand() {
  return (
    <section className="is-section soft">
      <div className="is-wrap is-trust">
        <div className="is-quote">
          <div className="is-stars" aria-label="Rated 5 out of 5">★★★★★</div>
          {/* TODO: replace with a real, approved quote from a partner college. */}
          <blockquote>“Our students walked into placement drives prepared, and we could finally see their progress batch by batch.”</blockquote>
          <div className="is-who">
            <span className="is-av" aria-hidden="true">TP</span>
            <div>
              <b>Training &amp; Placement Officer</b>
              <span>Partner engineering college</span>
            </div>
          </div>
        </div>
        <div className="is-recog">
          <span className="is-eyebrow">Recognitions</span>
          <h3>Registered, certified and trusted.</h3>
          <div className="is-rg">
            {recognitions.map(([name, note]) => (
              <div key={name}>
                {name}
                <small>{note}</small>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function CtaBand({
  eyebrow = "Let's work together",
  title = (
    <>
      Bring InfySkill <em>to your campus.</em>
    </>
  ),
  sub = "Tell us about your college and we'll plan the right programme for your students.",
  primary = { label: 'Book a demo →', href: '/contact' },
  message = 'Hello InfySkill Team, I would like to discuss a programme for our college.',
}: {
  eyebrow?: string;
  title?: ReactNode;
  sub?: ReactNode;
  primary?: { label: string; href: string };
  message?: string;
}) {
  return (
    <section className="is-section is-ctaband">
      <div className="is-wrap">
        <div className="is-cta">
          <span className="is-eyebrow on-white">{eyebrow}</span>
          <h2 className="is-h2">{title}</h2>
          <p className="is-sub">{sub}</p>
          <div className="is-actions">
            <Link className="is-btn is-btn-blue" href={primary.href}>
              {primary.label}
            </Link>
            <a className="is-btn is-btn-line" href={whatsappLink(message)} target="_blank" rel="noopener noreferrer">
              WhatsApp {site.phones[0]}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Faq({ items }: { items: [string, string][] }) {
  return (
    <div className="is-faq">
      {items.map(([q, a]) => (
        <details key={q}>
          <summary>{q}</summary>
          <p>{a}</p>
        </details>
      ))}
    </div>
  );
}

export const journey = [
  { k: 'Step 1', icon: '🧭', title: 'Discover', text: 'A free counselling call to understand your interests, strengths and goals. You get a personal course roadmap.' },
  { k: 'Step 2', icon: '💻', title: 'Learn', text: '2–3 month live online courses with expert trainers, doubt sessions, mentor calls and 1 year of LMS access.' },
  { k: 'Step 3', icon: '🛠️', title: 'Experience', text: 'Selected students intern with InfySkill Software Solutions as support engineers on real client projects and products.' },
  { k: 'Step 4', icon: '🎯', title: 'Get placed', text: 'Resume building, mock interviews, on-campus drive preparation, off-campus job links and referrals for selected roles.' },
];

export function Journey() {
  return (
    <div className="is-journey">
      {journey.map(step => (
        <div className="is-jstep" key={step.title}>
          <div className="ic" aria-hidden="true">{step.icon}</div>
          <span className="k">{step.k}</span>
          <h3>{step.title}</h3>
          <p>{step.text}</p>
        </div>
      ))}
    </div>
  );
}

export function CourseCard({ title, text, icon }: { title: string; text: string; icon: string }) {
  return (
    <a className="is-course" href={whatsappLink(`Hello InfySkill Team, I'm interested in the ${title} course. Please share the next batch date and fee.`)} target="_blank" rel="noopener noreferrer">
      <div className="top">
        <span className="ic" aria-hidden="true">{icon}</span>
        <span className="live">● Live online</span>
      </div>
      <h3>{title}</h3>
      <p>{text}</p>
      <div className="meta">
        <span>2–3 months</span>
        <span>English &amp; Telugu</span>
        <span>Certificate</span>
      </div>
      <div className="row">
        <span>Enquire for fees</span>
        <b className="is-link">Enquire →</b>
      </div>
    </a>
  );
}

export function Why({ items }: { items: [string, string, string][] }) {
  return (
    <div className="is-why">
      {items.map(([icon, title, text]) => (
        <div className="is-card" key={title}>
          <span className="ic" aria-hidden="true">{icon}</span>
          <h3>{title}</h3>
          <p>{text}</p>
        </div>
      ))}
    </div>
  );
}

export type EventPhoto = { src: string; caption: string; place?: string };

/** Real programme photos with captions — proof that we deliver on campus. */
export function EventGallery({ photos }: { photos: EventPhoto[] }) {
  return (
    <div className="is-events">
      {photos.map(p => (
        <figure key={p.src}>
          <div className="ph">
            <Image src={p.src} alt={`${p.caption}${p.place ? ` at ${p.place}` : ''}`} fill sizes="(max-width: 720px) 100vw, (max-width: 1080px) 50vw, 300px" style={{ objectFit: 'cover' }} />
          </div>
          <figcaption>
            <b>{p.caption}</b>
            {p.place && <span>{p.place}</span>}
          </figcaption>
        </figure>
      ))}
    </div>
  );
}
