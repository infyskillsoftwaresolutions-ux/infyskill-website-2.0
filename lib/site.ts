// Shared site content: contact details, navigation and proof points.
// Update numbers and contact details here and they change everywhere.

export const site = {
  name: 'InfySkill',
  legalName: 'InfySkill EduTech Pvt. Ltd.',
  // Live address of this site. Set NEXT_PUBLIC_APP_URL=https://infyskill.in once the domain points here;
  // until then Vercel production URL is used so link previews and the sitemap point at this site.
  url:
    process.env.NEXT_PUBLIC_APP_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'https://infyskill.in'),
  address: { street: 'Visakhapatnam', locality: 'Visakhapatnam', region: 'Andhra Pradesh', country: 'IN', lat: 17.700572362199587, lng: 83.3022558615644 },
  email: 'info@infyskill.in',
  phones: ['+91 90800 87187', '+91 93471 40822'],
  whatsapp: '919080087187',
  city: 'Visakhapatnam, Andhra Pradesh',
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=17.700572362199587%2C83.3022558615644',
  linkedin: 'https://www.linkedin.com/company/infyskill-edutech/',
  youtube: 'https://youtube.com/@infyskill_edutech',
  infytrakUrl: 'https://infytrak.infyskill.in',
  infyquizUrl: 'https://iq.infyskill.com',
  googleReviewsUrl: 'https://share.google/HSBci0B8pJYKmUWRV',
};

export function whatsappLink(message: string) {
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`;
}

export const stats = [
  { value: "15,000+", label: "Students trained" },
  { value: "20+", label: "Partner colleges" },
  { value: "5,000+", label: "Students placed" },
  { value: "15", label: "Live courses every month" },
];

export const companies = [
  ['Amazon', 'amazon.png'],
  ['Microsoft', 'microsoft.jpg'],
  ['TCS', 'tcs.jpg'],
  ['Accenture', 'accenture.jpeg'],
  ['Cognizant', 'cognizant.jpeg'],
  ['Capgemini', 'capegemini.jpg'],
  ['Wipro', 'wipro.jpeg'],
  ['HCL', 'hcl.png'],
] as const;

export const recognitions = [
  ['ISO', 'Certified'],
  ['DPIIT', 'Startup India'],
  ['MCA', 'Registered'],
  ['AICTE', 'Approved'],
  ['MSME', 'Registered'],
  ['2022', 'Founded'],
] as const;

export type NavItem = { label: string; href: string; description?: string; external?: boolean };
export type NavGroup = { label: string; items: NavItem[] };

export const navigation: (NavItem | NavGroup)[] = [
  { label: "About", href: "/about" },
  {
    label: "Academy",
    items: [
      { label: "All courses", href: "/academy", description: "15 live online courses, new batch every month" },
      { label: "Workshops & webinars", href: "/workshops", description: "Short, hands-on sessions" },
      { label: "Final-year projects", href: "/projects", description: "Guidance from idea to viva" },
      { label: "Free student tools", href: "/student-tools", description: "Resume, portfolio and code editor" },
    ],
  },
  {
    label: "Products",
    items: [
      { label: "Overview", href: "/products", description: "Platforms built from our classroom experience" },
      { label: "InfyTrak", href: "/infytrak", description: "Placement assessment and campus portal" },
      { label: "InfyQuiz", href: "/infyquiz", description: "Live interactive quizzes" },
    ],
  },
  { label: "For colleges", href: "/colleges" },
  { label: "For students", href: "/students" },
  { label: "Careers", href: "/careers" },
];
