'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Logo from './Logo';
import { navigation, type NavGroup } from '@/lib/site';

const isGroup = (item: (typeof navigation)[number]): item is NavGroup => 'items' in item;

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

  return (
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
              <Link key={item.href} href={item.href} aria-current={pathname === item.href ? 'page' : undefined}>
                {item.label}
              </Link>
            ),
          )}
        </nav>
        <div className="is-head-r">
          <Link href="/verify-certificate">Verify certificate</Link>
          <Link href="/contact?topic=Free counselling call" className="is-btn is-btn-blue is-btn-sm">
            Free counselling
          </Link>
          <button
            type="button"
            className="is-burger"
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setMobileOpen(open => !open)}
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
      <div id="mobile-menu" className="is-mobile" data-open={mobileOpen}>
        <div className="is-wrap is-mobile-in">
          {navigation.map(item =>
            isGroup(item) ? (
              <div key={item.label}>
                <h2>{item.label}</h2>
                {item.items.map(link => (
                  <Link key={link.href} href={link.href}>
                    {link.label}
                  </Link>
                ))}
              </div>
            ) : (
              <Link key={item.href} href={item.href}>
                {item.label}
              </Link>
            ),
          )}
          <Link href="/verify-certificate">Verify certificate</Link>
          <Link href="/contact">Contact us</Link>
        </div>
      </div>
    </header>
  );
}
