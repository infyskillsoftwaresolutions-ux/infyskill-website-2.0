// The email that carries a certificate PDF to the student.
import { escapeHtml, sendMail } from '../mailer';
import { nameCase, titleCase } from '../certificate-format';
import { site } from '../site';
import type { CertRow } from './certificates-store';
import { certificateFileName, renderCertificatePdf, verifyUrl } from './certificate-pdf';

const KIND: Record<string, string> = { internship: 'internship', course: 'course', workshop: 'workshop', exam: 'exam', '': 'programme' };

export async function sendCertificateEmail(c: CertRow) {
  const pdf = await renderCertificatePdf(c);
  const name = nameCase(c.name);
  const programme = titleCase(c.programme);
  const kind = KIND[c.type] ?? 'programme';
  const scored = c.type === 'exam' && c.maxScore ? ` with a score of ${c.score} / ${c.maxScore} (${Math.round(((c.score ?? 0) / c.maxScore) * 1000) / 10}%)` : '';
  const line = c.type === 'exam'
    ? `Congratulations on passing the ${programme} exam${scored}. Your certificate is attached as a PDF.`
    : `Congratulations on completing the ${programme} ${kind}. Your certificate is attached as a PDF.`;
  const link = verifyUrl(c.certId);
  const subject = `Your InfySkill certificate – ${programme}`;
  const text = [
    `Hi ${name},`,
    '',
    line,
    '',
    `Certificate ID: ${c.certId}`,
    `Anyone can check it is genuine here: ${link}`,
    '',
    `Questions? Reply to this email or write to ${site.email}.`,
    '',
    'Team InfySkill',
  ].join('\n');
  const html = `<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.6;color:#0f172a;max-width:560px">
  <p>Hi ${escapeHtml(name)},</p>
  <p>${escapeHtml(line).replace(escapeHtml(programme), `<b>${escapeHtml(programme)}</b>`)}</p>
  <p style="background:#f6f8fc;border-radius:10px;padding:12px 14px">Certificate ID: <b>${escapeHtml(c.certId)}</b><br>
  Anyone can check it is genuine: <a href="${escapeHtml(link)}">${escapeHtml(link.replace(/^https?:\/\//, ''))}</a></p>
  <p>Questions? Reply to this email or write to <a href="mailto:${site.email}">${site.email}</a>.</p>
  <p>Team InfySkill</p></div>`;
  await sendMail({
    to: c.email,
    subject,
    text,
    html,
    replyTo: site.email,
    attachments: [{ filename: certificateFileName(c), content: pdf, contentType: 'application/pdf' }],
  });
}
