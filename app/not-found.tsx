import type { Metadata } from 'next';
import Link from 'next/link';
import { Page } from '@/components/blocks';

export const metadata: Metadata = { title: 'Page not found', alternates: { canonical: null } };

export default function NotFound() {
  return (
    <Page>
      <section className="is-section nf">
        <div className="is-wrap nf-box">
          <span className="nf-code" aria-hidden="true">404</span>
          <h1 className="is-h1">This page <em>moved or does not exist.</em></h1>
          <p className="is-lead">The link may be old. Here are the pages most people look for.</p>
          <div className="nf-links">
            <Link href="/academy"><b>Courses</b><span>15 live courses every month</span></Link>
            <Link href="/student-tools"><b>Free student tools</b><span>Resume, portfolio, code editor</span></Link>
            <Link href="/verify-certificate"><b>Verify a certificate</b><span>Check a certificate ID</span></Link>
            <Link href="/colleges"><b>For colleges</b><span>Campus training & placements</span></Link>
          </div>
          <div className="is-actions" style={{ justifyContent: 'center' }}>
            <Link className="is-btn is-btn-blue" href="/">Go to home page →</Link>
            <Link className="is-btn is-btn-line" href="/contact">Contact us</Link>
          </div>
        </div>
      </section>
    </Page>
  );
}
