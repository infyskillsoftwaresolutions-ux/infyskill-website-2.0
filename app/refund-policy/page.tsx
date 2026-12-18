import type { Metadata } from 'next';
import Link from 'next/link';
import LegalPage from '@/components/LegalPage';
import { site } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Refund and cancellation policy',
  description: 'Refunds, cancellations and delivery for paid online exams from InfySkill EduTech Pvt. Ltd.',
  alternates: { canonical: '/refund-policy' },
};

export default function RefundPolicyPage() {
  return (
    <LegalPage title="Refund and cancellation policy" updated="19 December 2026">
      <p>This policy is for online certificate exams paid for on this website. The website is run by {site.legalName}, {site.city}.</p>

      <h2>What you get after paying</h2>
      <p>Your exam link is shown on the page as soon as the payment is confirmed, and is also sent to your email. Nothing is shipped. If the link has not reached you within an hour, check your Spam folder, then contact us.</p>

      <h2>Full refund</h2>
      <ul>
        <li>You ask within 7 days of paying and have not started the exam.</li>
        <li>You paid twice for the same exam by mistake. We refund the extra payment.</li>
        <li>The exam did not work because of a problem on our side.</li>
      </ul>

      <h2>No refund</h2>
      <p>Once you have started the exam, the fee is not refunded, including when you do not pass, unless the exam did not work because of a problem on our side.</p>

      <h2>How to ask</h2>
      <p>Email <a href={`mailto:${site.email}`}>{site.email}</a> from the email you registered with, and include your payment ID. You can also call {site.phones[0]}. Approved refunds go back to the same card, UPI or bank account you paid from. Banks usually take 5 to 7 working days to show the money.</p>

      <h2>Courses and internships</h2>
      <p>Fees and refunds for courses and internships are confirmed with you separately when you enrol. See also our <Link href="/terms">terms of use</Link> and <Link href="/privacy">privacy policy</Link>.</p>
    </LegalPage>
  );
}
