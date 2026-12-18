import type { Metadata } from 'next';
import Link from 'next/link';
import LegalPage from '@/components/LegalPage';
import { site } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Terms of use',
  description: 'Terms for using the InfySkill EduTech Pvt. Ltd. website and free student tools.',
};

export default function TermsPage() {
  return (
    <LegalPage title="Terms of use" updated="19 December 2026">
      <p>By using this website you agree to these terms. The website is run by {site.legalName}, {site.city}.</p>

      <h2>Information on this website</h2>
      <p>We try to keep course, programme and product details accurate and up to date. Batch dates, fees, durations and availability are confirmed with you directly before you enrol or sign up, and may change.</p>

      <h2>Courses, internships and programmes</h2>
      <p>Enrolment in a course, internship or college programme is confirmed separately by our team, along with its fee, schedule and any conditions. Those confirmed details apply to that course or programme.</p>

      <h2>Online certificate exams</h2>
      <p>Some exams have a fee, shown on the exam page before you pay. Payments are handled by Razorpay. The fee is for the number of attempts shown, for the person who registered, and does not guarantee a pass or a certificate. Use the same email in the exam that you registered with. Sharing the exam link or cheating can cancel your result. See our <Link href="/refund-policy">refund and cancellation policy</Link>.</p>

      <h2>Free student tools</h2>
      <ul>
        <li>The Resume Builder, Portfolio Builder and Code Editor are free to use and provided as they are.</li>
        <li>You are responsible for the content you create, and you own it.</li>
        <li>Please use the Code Editor fairly. Do not run code that is harmful or tries to overload the service. Usage limits may apply.</li>
      </ul>

      <h2>Certificates</h2>
      <p>Certificates are issued by InfySkill to students who complete the requirements of a course or internship. A certificate can be checked on the <Link href="/verify-certificate">Verify certificate</Link> page. Misusing or altering a certificate is not allowed.</p>

      <h2>Content and trademarks</h2>
      <p>The InfySkill name, logo, InfyTrak, InfyQuiz and the content on this website belong to {site.legalName}. Please do not copy them without permission.</p>

      <h2>Other websites</h2>
      <p>Links to other websites are provided for convenience. We are not responsible for their content.</p>

      <h2>Contact</h2>
      <p>Questions about these terms? Email <a href={`mailto:${site.email}`}>{site.email}</a>. See also our <Link href="/privacy">privacy policy</Link>.</p>
    </LegalPage>
  );
}
