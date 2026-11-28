import type { ReactNode } from 'react';
import { Page } from './blocks';

/** Simple readable layout for policy pages. */
export default function LegalPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <Page>
      <section className="is-section lg">
        <div className="is-wrap lg-wrap">
          <span className="is-eyebrow">Legal</span>
          <h1 className="is-h2" style={{ marginTop: 16 }}>{title}</h1>
          <p className="lg-date">Last updated: {updated}</p>
          <div className="lg-body">{children}</div>
        </div>
      </section>
    </Page>
  );
}
