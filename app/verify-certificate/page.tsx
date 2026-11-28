import type { Metadata } from 'next';
import CertificateCheck from '@/components/CertificateCheck';
import { Page, SectionHead } from '@/components/blocks';

export const metadata: Metadata = {
  title: 'Verify a certificate',
  description: 'Check that an InfySkill certificate is genuine using the certificate ID printed on it.',
};

export default function VerifyCertificatePage() {
  return (
    <Page>
      <section className="is-phero" style={{ textAlign: 'center' }}>
        <div className="is-wrap">
          <span className="is-eyebrow">Certificate verification</span>
          <h1 className="is-h1" style={{ margin: '20px auto', maxWidth: 820 }}>Verify an <em>InfySkill certificate.</em></h1>
          <p className="is-lead" style={{ margin: '0 auto' }}>Enter the certificate ID printed on the certificate to confirm it is genuine.</p>
          <CertificateCheck />
        </div>
      </section>

      <section className="is-section soft">
        <div className="is-wrap">
          <SectionHead center eyebrow="Who it's for" title={<>A record behind <em>every certificate.</em></>} />
          <div className="is-grid-3">
            {[
              ['🎓', 'For learners', 'Confirm your name and programme are recorded correctly.'],
              ['🏢', 'For employers', 'Hiring an InfySkill learner? Verify their certificate in seconds.'],
              ['🏫', 'For colleges', 'Check workshop and programme certificates issued to your students.'],
            ].map(([icon, title, text]) => (
              <div className="is-card" key={title}>
                <div className="num" aria-hidden="true">{icon}</div>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </Page>
  );
}
