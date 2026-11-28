import { NextResponse } from 'next/server';
import { escapeHtml, mailerConfigured, sendMail } from '@/lib/mailer';
import { clientKey, rateLimit } from '@/lib/rate-limit';
import { site } from '@/lib/site';

export const runtime = 'nodejs';

const clean = (value: unknown, max: number) => (typeof value === 'string' ? value.trim().slice(0, max) : '');

export async function POST(req: Request) {
  if (!rateLimit(clientKey(req, 'enquiry'), 5, 10 * 60 * 1000)) {
    return NextResponse.json({ message: 'Too many messages. Please try again in a few minutes.' }, { status: 429 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ message: 'Invalid request.' }, { status: 400 });
  }

  // Honeypot: real visitors never fill this hidden field.
  if (clean(body.website, 200)) return NextResponse.json({ message: 'Thank you. We will be in touch soon.' });

  const data = {
    name: clean(body.name, 120),
    email: clean(body.email, 160),
    phone: clean(body.phone, 30),
    organisation: clean(body.organisation, 160),
    role: clean(body.role, 60),
    topic: clean(body.topic, 60),
    message: clean(body.message, 4000),
  };

  if (data.name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email) || data.message.length < 5) {
    return NextResponse.json({ message: 'Please enter your name, a valid email and a short message.' }, { status: 400 });
  }

  if (!mailerConfigured()) {
    return NextResponse.json({ message: 'Online enquiries are not available right now. Please email or WhatsApp us.', fallback: true }, { status: 503 });
  }

  const rows: [string, string][] = [
    ['Name', data.name],
    ['Email', data.email],
    ['Phone', data.phone],
    ['College / organisation', data.organisation],
    ['Role', data.role],
    ['Topic', data.topic],
  ];
  const text = `${rows.map(([k, v]) => `${k}: ${v || '-'}`).join('\n')}\n\n${data.message}`;
  const html = `<table cellpadding="6">${rows
    .map(([k, v]) => `<tr><td><b>${k}</b></td><td>${escapeHtml(v || '-')}</td></tr>`)
    .join('')}</table><p style="white-space:pre-wrap">${escapeHtml(data.message)}</p>`;

  try {
    await sendMail({
      to: process.env.ENQUIRY_TO || site.email,
      replyTo: data.email,
      subject: `Website enquiry: ${data.topic || 'General'} from ${data.name}`,
      text,
      html,
    });
    return NextResponse.json({ message: 'Thank you. Our team will get back to you soon.' });
  } catch (error) {
    console.error('Enquiry email failed', error);
    return NextResponse.json({ message: 'We could not send your message. Please email or WhatsApp us.', fallback: true }, { status: 502 });
  }
}
