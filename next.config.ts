import type { NextConfig } from 'next';

// Once NEXT_PUBLIC_APP_URL points to the real domain (e.g. https://infyskill.in), visits to the
// Vercel address are sent there permanently, so Google sees only one copy of the site.
const VERCEL_HOST = 'infyskill-website-2.vercel.app';
const primaryHost = (() => {
  try {
    return process.env.NEXT_PUBLIC_APP_URL ? new URL(process.env.NEXT_PUBLIC_APP_URL).host : null;
  } catch {
    return null;
  }
})();
const domainRedirect =
  primaryHost && primaryHost !== VERCEL_HOST
    ? [{ source: '/:path*', has: [{ type: 'host' as const, value: VERCEL_HOST }], destination: `https://${primaryHost}/:path*`, permanent: true }]
    : [];

const securityHeaders = [
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=()' },
];

const nextConfig: NextConfig = {
  devIndicators: false,
  // Builds a self-contained server in .next/standalone for the Docker image on the VPS
  // (see deploy/vps/README.md). Vercel ignores this setting.
  output: 'standalone',
  images: { formats: ['image/avif', 'image/webp'] },
  async headers() {
    return [
      { source: '/:path*', headers: securityHeaders },
      // Razorpay's payment window opens on exam pages.
      { source: '/exams/:path*', headers: [{ key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(self "https://api.razorpay.com" "https://checkout.razorpay.com")' }] },
    ];
  },
  async redirects() {
    return [
      ...domainRedirect,
      // Old URLs kept working for printed links, bookmarks and Google.
      { source: '/insights', destination: '/verify-certificate', permanent: true },
      { source: '/platforms', destination: '/student-tools', permanent: true },
      { source: '/create-resume', destination: '/resume-builder', permanent: true },
      { source: '/resume', destination: '/resume-builder', permanent: true },
      { source: '/portfolio-generator', destination: '/portfolio-builder', permanent: true },
      { source: '/portfolio_builder', destination: '/portfolio-builder', permanent: true },
      { source: '/code', destination: '/code-editor', permanent: true },
      { source: '/code_editor', destination: '/code-editor', permanent: true },
      // Old 26-course catalog replaced by the 15 live courses in the Academy.
      { source: '/courses', destination: '/academy', permanent: true },
      { source: '/courses/:slug*', destination: '/academy', permanent: true },
      // Webinars are now part of the Workshops page.
      { source: '/webinars', destination: '/workshops#webinars', permanent: true },
      // Student accounts are not offered on this site yet.
      { source: '/login', destination: '/student-tools', permanent: false },
      { source: '/signup', destination: '/student-tools', permanent: false },
      { source: '/dashboard', destination: '/student-tools', permanent: false },
      { source: '/forgot-password', destination: '/student-tools', permanent: false },
      { source: '/reset-password', destination: '/student-tools', permanent: false },
    ];
  },
};

export default nextConfig;
