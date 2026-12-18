// Runs once when the server starts: carries on with certificate emails that were still waiting.
export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs' || process.env.NEXT_PHASE === 'phase-production-build' || !process.env.SMTP_HOST) return;
  const { resumeEmails } = await import('./lib/server/mail-queue');
  try {
    resumeEmails();
  } catch (error) {
    console.error('Could not resume certificate emails', error); // the website itself must still start
  }
}
