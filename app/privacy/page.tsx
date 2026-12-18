import type { Metadata } from 'next';
import Link from 'next/link';
import LegalPage from '@/components/LegalPage';
import { site } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Privacy policy',
  description: 'How InfySkill EduTech Pvt. Ltd. collects, uses and protects your information on infyskill.in.',
};

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy policy" updated="19 December 2026">
      <p>This policy explains what information {site.legalName} (&quot;InfySkill&quot;, &quot;we&quot;) collects through this website and how we use it.</p>

      <h2>Information you give us</h2>
      <p>When you fill a contact, enquiry, project, internship or careers form, we receive the details you enter, such as your name, email, phone number, college and message. When you message us on WhatsApp or by email, we receive what you send there.</p>

      <h2>How we use it</h2>
      <ul>
        <li>To reply to your enquiry, book a counselling call or share course details.</li>
        <li>To consider your application for an internship or job.</li>
        <li>To send information you asked for about our courses, programmes and products.</li>
      </ul>
      <p>We do not sell your personal information.</p>

      <h2>Free student tools</h2>
      <p>The Resume Builder, Portfolio Builder and Code Editor do not need an account. What you type in them is saved only in your own browser on your device, and we cannot see it. Clearing your browser data removes it.</p>
      <p>When you press <b>Run</b> in the Code Editor, your code and input are sent to a code-running service (Judge0) to produce the output. Do not include personal information in code you run.</p>

      <h2>Certificate verification</h2>
      <p>When you verify a certificate, we look up the certificate ID you enter in our records and show the matching details.</p>

      <h2>Exams and payments</h2>
      <p>When you register for an exam, we keep your name, email, phone number, result and, for paid exams, the amount and payment ID. Payments are handled by Razorpay, which receives your name, email, phone number and the card, UPI or bank details you enter. We never see or store your card, UPI or bank details.</p>

      <h2>Cookies and links</h2>
      <p>This website does not use advertising cookies. It links to other websites, such as InfyTrak, InfyQuiz, WhatsApp, LinkedIn and YouTube, which have their own privacy policies.</p>

      <h2>Your choices</h2>
      <p>You can ask us to see, correct or delete the information you have shared with us by emailing <a href={`mailto:${site.email}`}>{site.email}</a>.</p>

      <h2>Contact</h2>
      <p>{site.legalName}, {site.city}. Email <a href={`mailto:${site.email}`}>{site.email}</a> or call {site.phones[0]}. See also our <Link href="/terms">terms of use</Link>.</p>
    </LegalPage>
  );
}
