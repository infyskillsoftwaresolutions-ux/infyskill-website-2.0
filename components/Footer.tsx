import Image from 'next/image';
import Link from 'next/link';
import Logo from './Logo';
import FooterColumn from './FooterColumn';
import { GoogleStat } from './GoogleReviews';
import { recognitionLogos } from '@/lib/testimonials';
import { site, stats, whatsappLink } from '@/lib/site';

const columns: { title: string; links: [string, string][] }[] = [
  {
    title: 'Students',
    links: [
      ['All courses', '/academy'],
      ['Career guides & roadmaps', '/guides'],
      ['For students', '/students'],
      ['Internships', '/internships'],
      ['Final-year projects', '/projects'],
      ['Free student tools', '/student-tools'],
    ],
  },
  {
    title: 'Colleges & products',
    links: [
      ['For colleges', '/colleges'],
      ['Workshops & webinars', '/workshops'],
      ['InfyTrak', '/infytrak'],
      ['InfyQuiz', '/infyquiz'],
      ['Book a demo', '/contact?topic=College partnership'],
    ],
  },
  {
    title: 'Company',
    links: [
      ['About us', '/about'],
      ['Careers', '/careers'],
      ['Verify certificate', '/verify-certificate'],
      ['Contact us', '/contact'],
      ['InfySkill Software Solutions', 'https://infyskill.com'],
    ],
  },
];

const legal: [string, string][] = [
  ['Privacy policy', '/privacy'],
  ['Terms of use', '/terms'],
  ['Refund policy', '/refund-policy'],
];

const icons = {
  linkedin: 'M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9h4v12H3zM9 9h3.8v1.7h.1c.5-1 1.8-2 3.8-2 4 0 4.8 2.6 4.8 6V21h-4v-5.4c0-1.3 0-3-1.8-3s-2.1 1.4-2.1 2.9V21H9z',
  youtube: 'M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12 31 31 0 0 0 1 16.8a3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1c.4-1.6.5-4.8.5-4.8s0-3.2-.5-4.8zM9.7 15.1V8.9l5.8 3.1z',
  whatsapp: 'M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .1-3.2-.7-2.7-1.1-4.4-3.8-4.5-4-.1-.2-1.1-1.4-1.1-2.7s.7-1.9.9-2.2c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.3.5-.4.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.2.1.7-.1 1.2z',
};

function Svg({ d }: { d: string }) {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;
}

const waMessage = 'Hello InfySkill Team, I would like a free counselling call.';

export default function Footer() {
  return (
    <>
      {/* Counselling strip (hidden on pages that already end with their own call-to-action box) */}
      <section className="ft-cta is-page" aria-label="Free counselling call">
        <div className="is-wrap">
          <div className="ft-cta-box">
            <div>
              <h2>Not sure which course is right for you?</h2>
              <p>Book a free counselling call. We&apos;ll give you a personal roadmap in English or Telugu.</p>
            </div>
            <div className="ft-cta-btns">
              <Link className="ft-btn ft-btn-w" href="/contact?topic=Free counselling call">Book a free call →</Link>
              <a className="ft-btn ft-btn-g" href={whatsappLink(waMessage)} target="_blank" rel="noopener noreferrer">
                <Svg d={icons.whatsapp} /> WhatsApp us
              </a>
            </div>
          </div>
        </div>
      </section>

      <footer className="ft is-page">
        <div className="is-wrap">
          <div className="ft-grid">
            <div className="ft-brand">
              <div className="ft-logo"><Logo size="footer" /></div>
              <p className="ft-tag">Make your college years <span>count.</span></p>
              <p className="ft-about">Live courses, real internships and placement support for college students, from 1st year to final year.</p>
              <div className="ft-social">
                <a href={site.linkedin} target="_blank" rel="noopener noreferrer" aria-label="InfySkill on LinkedIn"><Svg d={icons.linkedin} /></a>
                <a href={site.youtube} target="_blank" rel="noopener noreferrer" aria-label="InfySkill on YouTube"><Svg d={icons.youtube} /></a>
                <a href={whatsappLink('Hello InfySkill Team')} target="_blank" rel="noopener noreferrer" aria-label="Chat with InfySkill on WhatsApp"><Svg d={icons.whatsapp} /></a>
              </div>
            </div>

            {columns.map(c => <FooterColumn key={c.title} title={c.title} links={c.links} />)}

            <div className="ft-contact">
              <h2>Get in touch</h2>
              <ul>
                <li>
                  <span className="ft-ic" aria-hidden="true">
                    <svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg>
                  </span>
                  <span><small>Email</small><a href={`mailto:${site.email}`}>{site.email}</a></span>
                </li>
                <li>
                  <span className="ft-ic" aria-hidden="true">
                    <svg viewBox="0 0 24 24"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" /></svg>
                  </span>
                  <span>
                    <small>Call / WhatsApp</small>
                    {site.phones.map(p => <a key={p} href={`tel:${p.replace(/\s/g, '')}`}>{p}</a>)}
                  </span>
                </li>
                <li>
                  <span className="ft-ic" aria-hidden="true">
                    <svg viewBox="0 0 24 24"><path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" /></svg>
                  </span>
                  <span>
                    <small>Office</small>
                    <b>Visakhapatnam, AP</b>
                    <a className="ft-map" href={site.mapsUrl} target="_blank" rel="noopener noreferrer">Open in Maps ↗</a>
                  </span>
                </li>
              </ul>
            </div>
          </div>

          <div className="ft-trust">
            <p className="ft-trust-lbl">Recognised &amp; registered<small>Government and quality certifications</small></p>
            <ul className="ft-badges">
              {recognitionLogos.map(r => (
                <li key={r.name} className={r.image.includes('dpiit') ? 'wide' : undefined}>
                  <Image src={r.image} alt={r.name} width={120} height={60} />
                </li>
              ))}
            </ul>
            <div className="ft-stats">
              <GoogleStat />
              <span className="ft-stats-div" aria-hidden="true" />
              <p className="ft-stat">{stats[0].value}<small>{stats[0].label.toLowerCase()} · {stats[1].value} colleges</small></p>
            </div>
          </div>

          <div className="ft-bottom">
            <span>© {new Date().getFullYear()} {site.legalName} All rights reserved.</span>
            <span className="ft-legal">
              {legal.map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}
            </span>
            <span className="ft-motto">Learn skills <i>→</i> Get experience <i>→</i> Get placed</span>
          </div>
        </div>
      </footer>
    </>
  );
}
