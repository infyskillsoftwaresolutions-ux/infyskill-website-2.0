import Link from 'next/link';
import Logo from './Logo';
import { site } from '@/lib/site';

const columns = [
  {
    title: "Students",
    links: [
      ["All courses", "/academy"],
      ["For students", "/students"],
      ["Workshops & webinars", "/workshops"],
      ["Final-year projects", "/projects"],
      ["Resume builder", "/create-resume"],
    ],
  },
  {
    title: "Colleges & products",
    links: [
      ["For colleges", "/colleges"],
      ["Products overview", "/products"],
      ["InfyTrak", "/infytrak"],
      ["InfyQuiz", "/infyquiz"],
      ["Book a demo", "/contact?topic=College partnership"],
    ],
  },
  {
    title: "Company",
    links: [
      ["About us", "/about"],
      ["Careers", "/careers"],
      ["Verify certificate", "/verify-certificate"],
      ["InfySkill Software Solutions", "https://infyskill.com"],
      ["Contact us", "/contact"],
    ],
  },
];

export default function Footer() {
  return (
    <footer className="is-footer is-page">
      <div className="is-wrap">
        <div className="is-fgrid">
          <div>
            <Logo size="footer" />
            <p className="is-fabout">{site.legalName} Training, assessment and placement support for colleges and students.</p>
            <div className="is-social">
              <a href={site.linkedin} target="_blank" rel="noopener noreferrer">
                LinkedIn ↗
              </a>
              <a href={site.youtube} target="_blank" rel="noopener noreferrer">
                YouTube ↗
              </a>
            </div>
          </div>
          {columns.map(column => (
            <div key={column.title}>
              <h2>{column.title}</h2>
              <ul>
                {column.links.map(([label, href]) => (
                  <li key={href}>
                    <Link href={href}>{label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div>
            <h2>Contact</h2>
            <ul>
              <li>
                <a href={`mailto:${site.email}`}>{site.email}</a>
              </li>
              {site.phones.map(phone => (
                <li key={phone}>
                  <a href={`tel:${phone.replace(/\s/g, '')}`}>{phone}</a>
                </li>
              ))}
              <li>
                <a href={site.mapsUrl} target="_blank" rel="noopener noreferrer">
                  {site.city}
                </a>
              </li>
              <li>
                <Link href="/contact">Contact us →</Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="is-legal">
          <span>
            © {new Date().getFullYear()} {site.legalName}. All rights reserved.
          </span>
          <span>Learn. Grow. Get Hired.</span>
        </div>
      </div>
    </footer>
  );
}
