'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Logo from './Logo';
import { navigation, site, whatsappLink, type NavGroup, type NavItem } from '@/lib/site';

const isGroup = (item: (typeof navigation)[number]): item is NavGroup => 'items' in item;

// Phone menu: audience cards first, then folding groups, then plain links.
const AUDIENCES = [
  { href: '/students', label: 'For students', text: 'Courses, internships & placement help', icon: '🎓', tone: 's' },
  { href: '/colleges', label: 'For colleges', text: 'Campus training, CRT & assessments', icon: '🏫', tone: 'c' },
];
const SUB_ICONS: Record<string, string> = {
  '/academy': '📚', '/workshops': '🛠️', '/projects': '🎯', '/student-tools': '🧰',
  '/products': '🧩', '/infytrak': '📊', '/infyquiz': '⚡',
};
const groups = navigation.filter(isGroup);
// The phone menu already shows "For students" as a card and "Verify certificate" as a row,
// so the matching desktop dropdown is left out there.
const mobileGroups = groups.filter(g => !AUDIENCES.some(a => a.label === g.label));
const plainLinks: NavItem[] = [
  ...navigation
    .filter((i): i is NavItem => !isGroup(i) && !AUDIENCES.some(a => a.href === i.href))
    .map(i => (i.href === '/about' ? { ...i, label: 'About us' } : i)),
  { label: 'Verify certificate', href: '/verify-certificate' },
];
const groupOf = (path: string) => mobileGroups.find(g => g.items.some(i => i.href === path))?.label ?? null;

function Chevron() {
  return (
    <svg viewBox="0 0 12 12" aria-hidden="true">
      <path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function Navbar() {
  const pathname = usePathname();
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileGroup, setMobileGroup] = useState<string | null>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const hovering = useRef(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // A short delay before closing lets the mouse travel from the button to the menu
  // (or cut a corner) without the menu disappearing.
  function cancelClose() {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = null;
  }
  function scheduleClose() {
    cancelClose();
    closeTimer.current = setTimeout(() => setOpenGroup(null), 200);
  }

  // Close menus when the route changes.
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpenGroup(null);
    setMobileOpen(false);
  }

  useEffect(() => {
    function onPointer(event: PointerEvent) {
      if (navRef.current && !navRef.current.contains(event.target as Node)) setOpenGroup(null);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpenGroup(null);
        setMobileOpen(false);
      }
    }
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
      if (closeTimer.current) clearTimeout(closeTimer.current);
    };
  }, []);

  // While the phone menu is open: stop the page scrolling, hide the floating WhatsApp button, focus Close.
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('menu-open', mobileOpen);
    if (mobileOpen) closeBtn.current?.focus();
    return () => root.classList.remove('menu-open');
  }, [mobileOpen]);

  return (
    <>
    <header className="is-header is-page">
      <a className="is-skip" href="#main">
        Skip to content
      </a>
      <div className="is-wrap is-header-in">
        <Logo />
        <nav className="is-nav" aria-label="Main" ref={navRef}>
          {navigation.map(item =>
            isGroup(item) ? (
              <div
                key={item.label}
                className="is-dd"
                data-open={openGroup === item.label}
                onPointerEnter={event => {
                  if (event.pointerType !== 'mouse') return;
                  hovering.current = true;
                  cancelClose();
                  setOpenGroup(item.label);
                }}
                onPointerLeave={event => {
                  if (event.pointerType !== 'mouse') return;
                  hovering.current = false;
                  scheduleClose();
                }}
              >
                <button
                  type="button"
                  className="is-nav-trigger"
                  aria-expanded={openGroup === item.label}
                  aria-haspopup="true"
                  onClick={() =>
                    // With a mouse the menu is already open on hover, so a click keeps it open.
                    // Touch and keyboard users toggle it.
                    setOpenGroup(open => (open === item.label && !hovering.current ? null : item.label))
                  }
                >
                  {item.label}
                  <Chevron />
                </button>
                <div className="is-dd-panel">
                  {item.items.map(link => (
                    <Link key={link.href} href={link.href}>
                      <b>{link.label}</b>
                      {link.description && <span>{link.description}</span>}
                    </Link>
                  ))}
                </div>
              </div>
            ) : (
              <Link key={item.href} href={item.href} aria-current={pathname === item.href || pathname.startsWith(`${item.href}/`) ? 'page' : undefined}>
                {item.label}
                {item.badge && <span className="is-nav-badge">{item.badge}</span>}
              </Link>
            ),
          )}
        </nav>
        <div className="is-head-r">
          <Link href="/contact?topic=Free counselling call" className="is-btn is-btn-blue is-btn-sm">
            Free counselling
          </Link>
          <button
            type="button"
            className="is-burger"
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            onClick={() => {
              setMobileGroup(groupOf(pathname));
              setMobileOpen(open => !open);
            }}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              {mobileOpen ? (
                <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              )}
            </svg>
          </button>
        </div>
      </div>
    </header>
      {/* Outside the header: the header's blur effect would otherwise trap this full-screen menu. */}
      <div id="mobile-menu" className="is-mobile is-page" data-open={mobileOpen} role="dialog" aria-modal="true" aria-label="Menu" hidden={!mobileOpen}>
        <div className="mm-top">
          <Logo />
          <button type="button" ref={closeBtn} className="mm-close" aria-label="Close menu" onClick={() => setMobileOpen(false)}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
          </button>
        </div>
        <div className="mm-scroll">
          <div className="mm-aud">
            {AUDIENCES.map(a => (
              <Link key={a.href} href={a.href} className={`mm-card ${a.tone}`} aria-current={pathname === a.href ? 'page' : undefined}>
                <span className="mm-ic" aria-hidden="true">{a.icon}</span>
                <b>{a.label} →</b>
                <small>{a.text}</small>
              </Link>
            ))}
          </div>
          <div className="mm-list">
            {mobileGroups.map(g => {
              const open = mobileGroup === g.label;
              const id = `mm-${g.label.toLowerCase()}`;
              return (
                <div key={g.label} className={`mm-group${open ? ' open' : ''}`}>
                  <button type="button" className="mm-row" aria-expanded={open} aria-controls={id} onClick={() => setMobileGroup(open ? null : g.label)}>
                    {g.label}
                    <span className="mm-ch" aria-hidden="true"><Chevron /></span>
                  </button>
                  <div id={id} className="mm-sub" hidden={!open}>
                    {g.items.map(link => (
                      <Link key={link.href} href={link.href} aria-current={pathname === link.href ? 'page' : undefined}>
                        <i aria-hidden="true">{SUB_ICONS[link.href] ?? '•'}</i>
                        <span>
                          <b>{link.label}</b>
                          {link.description && <small>{link.description}</small>}
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              );
            })}
            {plainLinks.map(link => (
              <Link key={link.href} href={link.href} className="mm-row" aria-current={pathname === link.href ? 'page' : undefined}>
                <span>{link.label}{link.badge && <span className="is-nav-badge">{link.badge}</span>}</span>
              </Link>
            ))}
          </div>
        </div>
        <div className="mm-foot">
          <Link href="/contact?topic=Free counselling call" className="mm-cta">Book a free counselling call →</Link>
          <div className="mm-mini">
            <a href={`tel:${site.phones[0].replace(/\s/g, '')}`}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" /></svg>
              Call
            </a>
            <a className="wa" href={whatsappLink('Hello InfySkill Team, I would like some information.')} target="_blank" rel="noopener noreferrer">
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .1-3.2-.7-2.7-1.1-4.4-3.8-4.5-4-.1-.2-1.1-1.4-1.1-2.7s.7-1.9.9-2.2c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.3.5-.4.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.2.1.7-.1 1.2z" /></svg>
              WhatsApp
            </a>
          </div>
        </div>
      </div>
    </>
  );
}
