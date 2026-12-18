// Sends certificate emails in the background, one at a time, so staff don't have to wait or keep a page open.
// The queue is the email_state column of the certificates table: it survives a restart.
import { db, logActivity } from './db';
import { getById } from './certificates-store';
import { sendCertificateEmail } from './certificate-mail';
import { mailerConfigured } from '../mailer';

const GAP_MS = 1500; // between two emails: mailboxes block bursts
const RETRY_MS = 8000;
const g = globalThis as unknown as { __infyskillMailer?: boolean };
const pause = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

/** Puts certificates in the queue. Revoked, already emailed and already waiting ones are left out. */
export function queueEmails(ids: number[], actor: string): number {
  if (!mailerConfigured()) return 0;
  const stmt = db().prepare(
    `UPDATE certificates SET email_state = 'queued', email_by = ?
     WHERE id = ? AND status = 'valid' AND email <> '' AND emailed_at IS NULL AND email_state NOT IN ('queued', 'sending')`,
  );
  const added = ids.reduce((n, id) => n + Number(stmt.run(actor, id).changes), 0);
  if (added) void work();
  return added;
}

/** Marks a certificate as being sent now. False when another send of it is already running. */
export function claimEmail(id: number): boolean {
  return Number(db().prepare(`UPDATE certificates SET email_state = 'sending' WHERE id = ? AND email_state <> 'sending'`).run(id).changes) > 0;
}
export function emailFailed(id: number) {
  db().prepare(`UPDATE certificates SET email_state = 'failed' WHERE id = ?`).run(id);
}
export function emailSent(id: number, certId: string, email: string, actor: string) {
  db().prepare(`UPDATE certificates SET email_state = '', emailed_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = ?`).run(id);
  logActivity(actor, 'emailed', `${certId} to ${email}`);
}

/** At server start: carry on with waiting emails. One cut off halfway may have gone out, so it is not repeated by itself. */
export function resumeEmails() {
  db().prepare(`UPDATE certificates SET email_state = 'failed' WHERE email_state = 'sending'`).run();
  if (mailerConfigured()) void work();
}

type MailError = { code?: string; responseCode?: number };
const temporary = (e: MailError) => ['ECONNECTION', 'ETIMEDOUT', 'ESOCKET', 'EDNS'].includes(e.code ?? '') || Math.floor((e.responseCode ?? 0) / 100) === 4;

async function work() {
  if (g.__infyskillMailer) return;
  g.__infyskillMailer = true;
  let failures = 0; // in a row
  try {
    for (;;) {
      const next = db().prepare(`SELECT id, email_by AS actor FROM certificates WHERE email_state = 'queued' ORDER BY id LIMIT 1`).get() as { id: number; actor: string } | undefined;
      if (!next) break;
      const c = getById(next.id)!;
      if (c.status !== 'valid' || !c.email || c.emailedAt) {
        db().prepare(`UPDATE certificates SET email_state = '' WHERE id = ?`).run(c.id);
        continue;
      }
      claimEmail(c.id);
      try {
        try {
          await sendCertificateEmail(c);
        } catch (error) {
          if (!temporary(error as MailError)) throw error;
          await pause(RETRY_MS);
          await sendCertificateEmail(c);
        }
        emailSent(c.id, c.certId, c.email, next.actor);
        failures = 0;
      } catch (error) {
        console.error('Certificate email failed', c.certId, error);
        emailFailed(c.id);
        // A wrong password, a full day's limit or a mail server that is down: stop instead of hammering it.
        if ((error as MailError).code === 'EAUTH' || ++failures >= 3) {
          db().prepare(`UPDATE certificates SET email_state = 'failed' WHERE email_state = 'queued'`).run();
          break;
        }
      }
      await pause(GAP_MS);
    }
  } catch (error) {
    console.error('Email queue stopped', error);
  } finally {
    g.__infyskillMailer = false;
  }
}
