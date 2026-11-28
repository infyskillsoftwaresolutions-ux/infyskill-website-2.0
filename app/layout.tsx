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
    default: 'InfySkill — Training, assessment & placement for colleges',
    template: '%s | InfySkill',
  },
  description:
    'InfySkill partners with colleges to train, assess and prepare students for placements: campus recruitment training, FDPs, workshops, InfyTrak assessments and InfyQuiz live quizzes.',
  icons: { icon: '/images/logoone.png', apple: '/images/logoone.png' },
  openGraph: {
    type: 'website',
    siteName: 'InfySkill',
    locale: 'en_IN',
    images: ['/images/events/vignan-infyskill-session-auditorium.jpg'],
  },
};

export const viewport: Viewport = { themeColor: '#4F6BFF' };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={sans.variable}>
      <body>
        {children}
        <WhatsAppButton />
      </body>
    </html>
  );
}
