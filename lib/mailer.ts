import nodemailer from 'nodemailer';

// deploy/vps/setup-email.py stores the password as base64, so symbols in it can't break the .env file.
const password = () => process.env.SMTP_PASS || Buffer.from(process.env.SMTP_PASS_B64 ?? '', 'base64').toString('utf8');

export function mailerConfigured(): boolean {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_PORT && process.env.SMTP_USER && password() && process.env.EMAIL_FROM);
}

export async function sendMail(options: {
  to: string;
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
  attachments?: { filename: string; content: Buffer | Uint8Array; contentType?: string }[];
}) {
  if (!mailerConfigured()) throw new Error('SMTP is not configured');
  const port = Number(process.env.SMTP_PORT);
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: port === 465,
    auth: { user: process.env.SMTP_USER, pass: password() },
    // Never wait minutes for a mail server that doesn't answer.
    connectionTimeout: 15_000,
    greetingTimeout: 15_000,
    socketTimeout: 60_000,
  });
  await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    ...options,
    attachments: options.attachments?.map(a => ({ ...a, content: Buffer.from(a.content) })),
  });
}

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
}
