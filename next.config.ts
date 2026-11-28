import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  devIndicators: false,
  async redirects() {
    return [
      // Old certificate URL kept working for printed links and bookmarks.
      { source: '/insights', destination: '/verify-certificate', permanent: true },
      { source: '/platforms', destination: '/students', permanent: true },
    ];
  },
};

export default nextConfig;
