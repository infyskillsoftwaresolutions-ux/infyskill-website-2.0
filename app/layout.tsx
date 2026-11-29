import type { Metadata, Viewport } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import './site.css';
import WhatsAppButton from '@/components/WhatsAppButton';
import { site } from '@/lib/site';

const sans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-sans',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  // Each page declares its own address on the main domain (www.infyskill.in) as the canonical URL.
  alternates: { canonical: './' },
  title: {
    default: 'InfySkill – Courses, Internships & Placements for Students',
    template: '%s | InfySkill',
  },
  description:
    'Live online courses in English & Telugu, internships and placement support for college students. 15,000+ trained across 20+ colleges. Book a free call.',
  openGraph: {
    type: 'website',
    siteName: 'InfySkill',
    locale: 'en_IN',
    images: [{ url: '/images/events/vignan-infyskill-session-auditorium.jpg', alt: 'InfySkill session with college students' }],
  },
  twitter: {
    card: 'summary_large_image',
    images: ['/images/events/vignan-infyskill-session-auditorium.jpg'],
  },
};

const orgJsonLd = {
  '@context': 'https://schema.org',
  '@type': ['EducationalOrganization', 'LocalBusiness'],
  '@id': `${site.url}/#organization`,
  name: site.legalName,
  alternateName: site.name,
  url: site.url,
  logo: `${site.url}/images/infyskill-logo.png`,
  image: `${site.url}/images/events/vignan-infyskill-session-auditorium.jpg`,
  description: 'InfySkill trains college students with live online courses in English and Telugu, internships and placement support, and partners with colleges for campus training.',
  email: site.email,
  telephone: site.phones[0],
  address: {
    '@type': 'PostalAddress',
    streetAddress: site.address.street,
    addressLocality: site.address.locality,
    postalCode: site.address.postalCode,
    addressRegion: site.address.region,
    addressCountry: site.address.country,
  },
  geo: { '@type': 'GeoCoordinates', latitude: site.address.lat, longitude: site.address.lng },
  hasMap: site.mapsUrl,
  areaServed: ['Andhra Pradesh', 'Telangana', 'India'],
  knowsLanguage: ['English', 'Telugu'],
  founder: { '@type': 'Person', name: 'V. Samara Simha Reddy', jobTitle: 'Director & CEO' },
  sameAs: [site.linkedin, site.youtube, site.googleReviewsUrl, 'https://infyskill.com'],
  contactPoint: site.phones.map(telephone => ({ '@type': 'ContactPoint', telephone, contactType: 'customer support', availableLanguage: ['English', 'Telugu'] })),
};

export const viewport: Viewport = { themeColor: '#4F6BFF' };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={sans.variable}>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }} />
        {children}
        <WhatsAppButton />
      </body>
    </html>
  );
}
