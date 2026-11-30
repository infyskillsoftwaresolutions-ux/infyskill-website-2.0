import type { Guide } from '@/lib/guides';

// Facts from Microsoft Learn (certification page + AZ-900 study guide), checked 30 Nov 2026:
// 45 minutes, pass mark 700, skills measured as of 20 July 2026. Price varies by country.
const guide: Guide = {
  slug: 'azure-az-900-roadmap',
  category: 'certification',
  title: 'Microsoft Azure Fundamentals (AZ-900): 3-Week Roadmap',
  cardTitle: 'Azure\nAZ-900',
  summary: 'Exam format, the three skill areas and their weightage, a 3-week plan with free Microsoft Learn modules, and how to book.',
  description: 'Azure AZ-900 roadmap for students: exam format, skills measured and weightage, a 3-week study plan with free Microsoft Learn resources and booking steps.',
  updated: '2026-11-30',
  verified: { date: '2026-11-30', against: 'Microsoft Learn certification page and AZ-900 study guide (skills measured as of 20 July 2026)' },
  readMinutes: 10,
  duration: '3 weeks',
  level: 'Beginner',
  branches: [],
  years: [1, 2, 3, 4],
  keywords: ['azure', 'microsoft', 'az-900', 'az900', 'cloud', 'fundamentals', 'certification'],
  facts: [
    ['Exam time', '45 min'],
    ['Pass mark', '700 / 1000'],
    ['Level', 'Beginner'],
    ['Fee', 'Varies by country'],
    ['Study time', '~3 weeks'],
  ],
  before: {
    who: 'Any student who wants a first cloud certificate, especially if you plan to work with Microsoft technologies or Azure.',
    prerequisites: 'No coding or cloud experience needed. Basic computer knowledge is enough.',
  },
  sections: [
    {
      type: 'weights',
      id: 'skills',
      title: 'Skills measured',
      note: 'Microsoft publishes ranges, not exact percentages. The exam is proctored and may include interactive question types.',
      items: [
        { name: 'Describe cloud concepts', percent: 28, label: '25–30%', topics: 'Cloud computing, benefits of the cloud, IaaS / PaaS / SaaS, public / private / hybrid cloud' },
        { name: 'Describe Azure architecture and services', percent: 38, label: '35–40%', topics: 'Regions and availability zones, compute, networking, storage, identity and access (Microsoft Entra ID)' },
        { name: 'Describe Azure management and governance', percent: 33, label: '30–35%', topics: 'Cost management, governance and compliance tools, managing and deploying resources, monitoring' },
      ],
    },
    {
      type: 'roadmap',
      id: 'roadmap',
      title: 'The 3-week roadmap',
      phases: [
        {
          title: 'Cloud concepts',
          when: 'Days 1–5',
          summary: 'Why companies use the cloud and the basic models every cloud exam asks about.',
          tasks: [
            'What cloud computing is, and the shared responsibility model',
            'Benefits: high availability, scalability, reliability, security',
            'Service models: IaaS, PaaS, SaaS',
            'Deployment models: public, private, hybrid',
            'Consumption-based pricing (pay as you go)',
          ],
          resources: [{ label: 'Microsoft Learn: AZ-900 learning path', href: 'https://learn.microsoft.com/en-us/credentials/certifications/azure-fundamentals/', kind: 'docs' }],
        },
        {
          title: 'Azure architecture & services',
          when: 'Days 6–12',
          summary: 'The biggest skill area: how Azure is organised and its core services.',
          tasks: [
            'Regions, region pairs, availability zones, resource groups, subscriptions',
            'Compute: virtual machines, containers, Azure Functions, App Service',
            'Networking: virtual networks, VPN Gateway, DNS',
            'Storage: storage accounts, blob tiers, redundancy options',
            'Identity: Microsoft Entra ID, multi-factor authentication, Zero Trust',
          ],
          resources: [{ label: 'Azure free account', href: 'https://azure.microsoft.com/en-in/pricing/free-services', kind: 'practice' }],
        },
        {
          title: 'Management & governance',
          when: 'Days 13–17',
          summary: 'Cost, compliance and the tools used to manage Azure.',
          tasks: [
            'Factors that affect cost, Pricing Calculator, Cost Management',
            'Azure Policy, resource locks, Microsoft Purview',
            'Azure portal, Cloud Shell, Azure CLI, ARM templates',
            'Azure Monitor, Service Health, Azure Advisor',
          ],
        },
        {
          title: 'Practice & book',
          when: 'Days 18–21',
          summary: 'Practise under time pressure, then book your slot.',
          tasks: [
            'Take the free official practice assessment',
            'Revise the skill area where you score lowest',
            'Book the exam through your Microsoft Learn profile (Pearson VUE)',
          ],
          resources: [{ label: 'AZ-900 study guide (skills measured)', href: 'https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/az-900', kind: 'docs' }],
        },
      ],
    },
    {
      type: 'text',
      id: 'next',
      title: 'After AZ-900',
      paragraphs: ['AZ-900 shows you understand cloud basics on Azure. For a cloud job, follow it with a role-based certification and hands-on projects:'],
      bullets: [
        'Azure Administrator (AZ-104): for cloud and support roles.',
        'Azure Developer (AZ-204): if you enjoy coding.',
        'Azure AI Fundamentals or Data Fundamentals: if you are heading towards AI or data.',
      ],
    },
  ],
  mistakes: [
    'Mixing up IaaS, PaaS and SaaS. Practise with real examples until it is automatic.',
    'Skipping management and governance. It is roughly a third of the exam.',
    'Memorising old service names. Microsoft renames services (Azure AD is now Microsoft Entra ID); study from the current study guide.',
    'Booking before taking the free practice assessment.',
  ],
  faqs: [
    ['How long is the AZ-900 exam?', 'Microsoft gives you 45 minutes to complete the exam.'],
    ['What is the passing score?', 'A score of 700 or more (on a scale of 1–1000) is required to pass.'],
    ['How much does AZ-900 cost in India?', 'Microsoft prices the exam by the country where it is taken. Check the current price on the exam page when you schedule. Look out for free Microsoft events that include exam vouchers.'],
    ['Can I retake it if I fail?', 'Yes. Microsoft allows a retake 24 hours after the first attempt; later retakes follow its retake policy.'],
    ['AZ-900 or AWS Cloud Practitioner first?', 'Either is a good first cloud certificate. Pick the cloud used by the companies you are targeting; the concepts carry over.'],
  ],
  related: ['aws-cloud-practitioner-roadmap', 'google-cloud-digital-leader-roadmap', 'full-stack-developer-roadmap'],
  course: { title: 'Cloud Computing', text: 'Learn cloud models, virtualisation, storage and deployment live with a trainer, with hands-on labs.' },
  sources: [
    { label: 'Microsoft Certified: Azure Fundamentals', href: 'https://learn.microsoft.com/en-us/credentials/certifications/azure-fundamentals/' },
    { label: 'AZ-900 study guide', href: 'https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/az-900' },
  ],
};

export default guide;
