import type { Metadata, Viewport } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import './styles.css';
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
  title: {
    default: 'InfySkill — Make your college years count | Courses, internships & placements',
    template: '%s | InfySkill',
  },
  description:
    'InfySkill trains college students from 1st year with live online courses in English & Telugu, real internships and placement support. 15,000+ students trained across 20+ colleges. Free counselling call.',
  icons: { icon: '/images/logoone.png', apple: '/images/logoone.png' },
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
  '@type': 'EducationalOrganization',
  name: site.legalName,
  alternateName: site.name,
  url: site.url,
  logo: `${site.url}/images/infyskill-logo.png`,
  email: site.email,
  telephone: site.phones[0],
  address: {
    '@type': 'PostalAddress',
    addressLocality: site.address.locality,
    addressRegion: site.address.region,
    addressCountry: site.address.country,
  },
  geo: { '@type': 'GeoCoordinates', latitude: site.address.lat, longitude: site.address.lng },
  founder: { '@type': 'Person', name: 'V. Samara Simha Reddy', jobTitle: 'Director & CEO' },
  sameAs: [site.linkedin, site.youtube, 'https://infyskill.com'],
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
