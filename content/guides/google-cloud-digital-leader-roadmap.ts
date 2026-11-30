import type { Guide } from '@/lib/guides';

// Facts from cloud.google.com/learn/certification/cloud-digital-leader and the official exam guide
// (launched 12 Aug 2026), checked 30 Nov 2026.
const guide: Guide = {
  slug: 'google-cloud-digital-leader-roadmap',
  category: 'certification',
  title: 'Google Cloud Digital Leader: 4-Week Certification Roadmap',
  cardTitle: 'Google Cloud\nDigital Leader',
  summary: 'Google Cloud’s entry-level certificate: exam format, the six sections and their weightage, and a 4-week plan with free resources.',
  description: 'Google Cloud Digital Leader roadmap: exam format, fee, the six exam sections with weightage, a 4-week study plan and free Google Cloud Skills Boost resources.',
  updated: '2026-11-30',
  verified: { date: '2026-11-30', against: 'Google Cloud certification page and the official exam guide (launched 12 Aug 2026)' },
  readMinutes: 10,
  duration: '4 weeks',
  level: 'Beginner',
  branches: [],
  years: [1, 2, 3, 4],
  keywords: ['google cloud', 'gcp', 'cloud digital leader', 'cdl', 'certification', 'cloud'],
  facts: [
    ['Questions', '50–60'],
    ['Duration', '90 min'],
    ['Fee', 'USD 99 + tax'],
    ['Format', 'Online or test centre'],
    ['Valid for', '3 years'],
  ],
  before: {
    who: 'Students who want a first cloud certificate focused on understanding cloud, data and AI, not on coding.',
    prerequisites: 'No prerequisites. Google recommends experience working with technical people; for students, basic computer knowledge is enough.',
  },
  sections: [
    {
      type: 'weights',
      id: 'sections',
      title: 'Exam sections & weightage',
      note: '50–60 multiple-choice questions in 90 minutes, in English, Japanese, Spanish, Portuguese or French. A shorter renewal exam is available when you recertify.',
      items: [
        { name: 'Digital transformation with Google Cloud', percent: 18, label: '~18%', topics: 'Why cloud matters, cloud models, networking basics, regions and zones, IaaS / PaaS / SaaS' },
        { name: 'Exploring data transformation', percent: 18, label: '~18%', topics: 'Databases vs warehouses vs lakes, BigQuery, Cloud Storage classes, Looker, streaming with Pub/Sub and Dataflow' },
        { name: 'Innovating with Google Cloud AI', percent: 18, label: '~18%', topics: 'AI, ML and generative AI basics, agentic AI, data quality, pre-trained APIs, Gemini, responsible AI' },
        { name: 'Modernizing infrastructure and applications', percent: 18, label: '~18%', topics: 'Migration terms, VMs, containers, GKE, serverless (Cloud Run), APIs and Apigee' },
        { name: 'Trust and security', percent: 18, label: '~18%', topics: 'Threats, zero trust, encryption, IAM, Security Command Center, compliance' },
        { name: 'Scaling with Google Cloud operations', percent: 10, label: '~10%', topics: 'CapEx vs OpEx, cost control, resource hierarchy, observability, SRE basics (SLIs, SLOs, SLAs)' },
      ],
    },
    {
      type: 'roadmap',
      id: 'roadmap',
      title: 'The 4-week roadmap',
      phases: [
        {
          title: 'Cloud & digital transformation',
          when: 'Week 1',
          summary: 'The business case for cloud and the core concepts.',
          tasks: [
            'Cloud vs on-premises, and why companies move',
            'Private, hybrid and multicloud',
            'Regions, zones and Google’s global network',
            'IaaS, PaaS and SaaS with examples',
          ],
          resources: [{ label: 'Google Cloud Skills Boost: Cloud Digital Leader path', href: 'https://www.cloudskillsboost.google/', kind: 'video' }],
        },
        {
          title: 'Data & AI',
          when: 'Week 2',
          summary: 'Two sections that together make up more than a third of the exam.',
          tasks: [
            'Databases, data warehouses and data lakes',
            'Which product for which job: Cloud SQL, Spanner, Bigtable, BigQuery, Firestore',
            'Looker dashboards and streaming analytics',
            'AI vs ML vs generative AI, and why data quality matters',
            'Pre-trained APIs (Vision, Translation, Speech-to-Text) and Gemini',
          ],
        },
        {
          title: 'Infrastructure & security',
          when: 'Week 3',
          summary: 'How applications run on Google Cloud and how they are protected.',
          tasks: [
            'Migration terms: rehost, replatform, refactor',
            'Compute Engine, GKE and Cloud Run: when to use each',
            'APIs and Apigee',
            'Zero trust, encryption, IAM and multi-factor authentication',
          ],
        },
        {
          title: 'Operations, practice & booking',
          when: 'Week 4',
          summary: 'Cost and reliability basics, then exam practice.',
          tasks: [
            'Resource hierarchy: organisation, folders, projects',
            'Budgets, quotas and billing reports',
            'Reliability terms: SLIs, SLOs, SLAs',
            'Try the official sample questions, then book online or at a test centre',
          ],
          resources: [{ label: 'Cloud Digital Leader certification page', href: 'https://cloud.google.com/learn/certification/cloud-digital-leader', kind: 'docs' }],
        },
      ],
    },
  ],
  mistakes: [
    'Treating it as a technical exam. Most questions ask which product solves a business problem, not how to configure it.',
    'Studying old material. The exam guide was updated in August 2026 and now covers agentic AI and newer product names.',
    'Ignoring the data section. Know when to choose BigQuery, Cloud SQL, Spanner or Cloud Storage.',
  ],
  faqs: [
    ['How long is the Cloud Digital Leader certification valid?', 'Three years. When renewing, you can choose the shorter renewal exam (20 questions, 45 minutes).'],
    ['Do I need coding for this exam?', 'No. It tests cloud, data, AI and security concepts and how they help a business.'],
    ['Can I take it from home?', 'Yes. Google offers it online-proctored as well as at test centres.'],
    ['Is it useful for freshers?', 'Yes, as a first step. It shows you understand cloud and AI basics. For technical roles, follow it with the Associate Cloud Engineer certification.'],
  ],
  related: ['azure-az-900-roadmap', 'aws-cloud-practitioner-roadmap', 'ai-ml-engineer-roadmap'],
  course: { title: 'Cloud Computing', text: 'Learn cloud models, storage and deployment live with a trainer, with hands-on labs.' },
  sources: [
    { label: 'Google Cloud Digital Leader certification', href: 'https://cloud.google.com/learn/certification/cloud-digital-leader' },
    { label: 'Official exam guide (PDF)', href: 'https://services.google.com/fh/files/misc/cloud_digital_leader_exam_guide_english.pdf' },
  ],
};

export default guide;
