import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  devIndicators: false,
  images: { formats: ['image/avif', 'image/webp'] },
  async redirects() {
    return [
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
