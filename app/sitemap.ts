import type { MetadataRoute } from 'next';
import { site } from '@/lib/site';
import { guides } from '@/content/guides';

const pages: [string, number][] = [
  ['', 1],
  ['/about', 0.8],
  ['/academy', 0.9],
  ['/academy/crt', 0.7],
  ['/academy/fdp', 0.7],
  ['/workshops', 0.7],
  ['/projects', 0.6],
  ['/internships', 0.7],
  ['/products', 0.8],
  ['/infytrak', 0.8],
  ['/infyquiz', 0.8],
  ['/colleges', 0.9],
  ['/students', 0.9],
  ['/guides', 0.9],
  ['/student-tools', 0.8],
  ['/resume-builder', 0.8],
  ['/portfolio-builder', 0.7],
  ['/code-editor', 0.7],
  ['/exams', 0.8],
  ['/verify-certificate', 0.6],
  ['/careers', 0.6],
  ['/contact', 0.7],
  ['/privacy', 0.3],
  ['/terms', 0.3],
  ['/refund-policy', 0.3],
];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    ...pages.map(([path, priority]) => ({ url: `${site.url}${path}`, lastModified: now, priority })),
    ...guides.map(g => ({ url: `${site.url}/guides/${g.slug}`, lastModified: new Date(g.updated), priority: 0.8 })),
  ];
}
