// Runs once when the server starts: carries on with emails that were still waiting, and keeps checking exam payments.
export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs' || process.env.NEXT_PHASE === 'phase-production-build') return;
  // The website itself must still start if one of these fails.
  if (process.env.SMTP_HOST) {
    try {
      (await import('./lib/server/mail-queue')).resumeEmails();
    } catch (error) {
      console.error('Could not resume certificate emails', error);
    }
  }
  if (process.env.RAZORPAY_KEY_ID) {
    try {
      (await import('./lib/server/payments')).startPaymentChecks();
    } catch (error) {
      console.error('Could not start payment checks', error);
    }
  }
}
