// Shared site content: contact details, navigation and proof points.
// Update numbers and contact details here and they change everywhere.

export const site = {
  name: 'InfySkill',
  legalName: 'InfySkill EduTech Pvt. Ltd.',
  // Main address of the site (also set as NEXT_PUBLIC_APP_URL in Vercel). Used for canonical tags,
  // link previews, the sitemap and Google business data.
  url: process.env.NEXT_PUBLIC_APP_URL || 'https://www.infyskill.in',
  // Address as on the InfySkill EduTech Google Business Profile.
  address: {
    street: '20-112-42, Agraharam St, Veedhichangal Rao Peta, Relliveedhi',
    locality: 'Visakhapatnam',
    region: 'Andhra Pradesh',
    postalCode: '530001',
    country: 'IN',
    lat: 17.700572362199587,
    lng: 83.3022558615644,
  },
  email: 'info@infyskill.in',
  phones: ['+91 90800 87187', '+91 93471 40822'],
  whatsapp: '919080087187',
  city: 'Visakhapatnam, Andhra Pradesh',
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=17.700572362199587%2C83.3022558615644',
  linkedin: 'https://www.linkedin.com/company/infyskill-edutech/',
  youtube: 'https://youtube.com/@infyskill_edutech',
  infytrakUrl: 'https://infytrak.infyskill.in',
  infyquizUrl: 'https://iq.infyskill.com',
  googleReviewsUrl: 'https://share.google/G8UwfwiaRp0NHqhPh',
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
  ['MSME', 'Registered'],
  ['2022', 'Founded'],
] as const;

export type NavItem = { label: string; href: string; description?: string; external?: boolean; badge?: string };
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
  { label: "Guides", href: "/guides", badge: "New" },
  { label: "Exams", href: "/exams", badge: "New" },
  { label: "For colleges", href: "/colleges" },
  {
    label: "For students",
    items: [
      { label: "For students", href: "/students", description: "Courses, internships & placement help" },
      { label: "Verify certificate", href: "/verify-certificate", description: "Check an InfySkill certificate ID" },
    ],
  },
  { label: "Careers", href: "/careers" },
];
