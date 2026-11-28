import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  devIndicators: false,
  async redirects() {
    return [
      // Old URLs kept working for printed links and bookmarks.
      { source: '/insights', destination: '/verify-certificate', permanent: true },
      { source: '/platforms', destination: '/student-tools', permanent: true },
      { source: '/create-resume', destination: '/resume-builder', permanent: true },
      { source: '/resume', destination: '/resume-builder', permanent: true },
      { source: '/portfolio-generator', destination: '/portfolio-builder', permanent: true },
      { source: '/portfolio_builder', destination: '/portfolio-builder', permanent: true },
      { source: '/code', destination: '/code-editor', permanent: true },
      { source: '/code_editor', destination: '/code-editor', permanent: true },
    ];
  },
};

export default nextConfig;
