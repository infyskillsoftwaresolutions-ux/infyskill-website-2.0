'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const GROUPS: { title?: string; links: { href: string; label: string; icon: string; soon?: boolean }[] }[] = [
  { links: [{ href: '/admin', label: 'Overview', icon: '📊' }] },
  {
    title: 'Certificates',
    links: [
      { href: '/admin/certificates', label: 'Certificates', icon: '📜' },
      { href: '/admin/bulk', label: 'Bulk upload', icon: '⬆️' },
    ],
  },
  { title: 'Collect details', links: [{ href: '/admin/forms', label: 'Forms', icon: '📋' }] },
  { title: 'Exams', links: [{ href: '/admin/exams', label: 'Exams', icon: '📝' }] },
  {
    title: 'Admin',
    links: [
      { href: '/admin/staff', label: 'Staff access', icon: '👥' },
      { href: '/admin/activity', label: 'Activity log', icon: '🕘' },
    ],
  },
];

export default function AdminNav() {
  const path = usePathname();
  return (
    <nav className="adm-nav" aria-label="Admin">
      {GROUPS.map((g, i) => (
        <div key={i} style={{ display: 'contents' }}>
          {g.title && <p>{g.title}</p>}
          {g.links.map(l =>
            l.soon ? (
              <span key={l.href} className="adm-nav-soon" style={{ display: 'flex', gap: 10, padding: '9px 12px', color: '#9aa3b5', fontWeight: 600 }}>
                <span aria-hidden="true">{l.icon}</span>{l.label}<span className="soon" style={{ marginLeft: 'auto', fontSize: 10.5, fontWeight: 800 }}>SOON</span>
              </span>
            ) : (
              <Link key={l.href} href={l.href} aria-current={path === l.href || (l.href !== '/admin' && path.startsWith(`${l.href}/`)) ? 'page' : undefined}>
                <span aria-hidden="true">{l.icon}</span>{l.label}
              </Link>
            ),
          )}
        </div>
      ))}
    </nav>
  );
}
