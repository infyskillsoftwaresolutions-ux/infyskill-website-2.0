import type { Guide } from '@/lib/guides';

const guide: Guide = {
  slug: 'aws-cloud-practitioner-roadmap',
  category: 'certification',
  title: 'AWS Certified Cloud Practitioner (CLF-C02): 30-Day Roadmap',
  cardTitle: 'AWS Cloud\nPractitioner',
  summary: 'Exam format, domains and weightage, a 30-day study plan with free AWS resources, and how to book the exam.',
  description: 'AWS Cloud Practitioner CLF-C02 roadmap for students: exam format, domain weightage, a 4-week study plan, free resources and booking steps.',
  updated: '2026-11-30',
  verified: { date: '2026-11-30', against: 'AWS Certification official page' },
  readMinutes: 11,
  duration: '30 days',
  level: 'Beginner',
  branches: [],
  years: [2, 3, 4],
  featured: true,
  keywords: ['aws', 'cloud', 'clf-c02', 'certification', 'amazon web services'],
  facts: [
    ['Questions', '65'],
    ['Duration', '90 min'],
    ['Fee', 'USD 100'],
    ['Format', 'Online or test centre'],
    ['Study time', '~30 days'],
  ],
  before: {
    who: 'Students starting with cloud, or anyone who wants a first globally recognised certificate on their resume.',
    prerequisites: 'No coding or AWS experience needed. Basic computer and internet knowledge is enough.',
  },
  sections: [
    {
      type: 'weights',
      id: 'domains',
      title: 'Exam domains & weightage',
      note: '65 multiple-choice or multiple-response questions in 90 minutes. Pass/fail on a scaled score; 15 questions are unscored trial questions.',
      items: [
        { name: 'Cloud Concepts', percent: 24, topics: 'Benefits of cloud, Well-Architected Framework, migration, cloud economics' },
        { name: 'Security & Compliance', percent: 30, topics: 'Shared responsibility model, IAM, security services, compliance' },
        { name: 'Cloud Technology & Services', percent: 34, topics: 'Compute, storage, databases, networking, global infrastructure' },
        { name: 'Billing, Pricing & Support', percent: 12, topics: 'Pricing models, Cost Explorer, budgets, support plans' },
      ],
    },
    {
      type: 'roadmap',
      id: 'roadmap',
      title: 'The 30-day roadmap',
      phases: [
        {
          title: 'Cloud concepts & global infrastructure',
          when: 'Days 1–7',
          summary: 'What cloud computing is, why companies use it, and how AWS is organised worldwide.',
          tasks: [
            'Cloud models: IaaS, PaaS, SaaS; public, private, hybrid',
            'Six benefits of cloud and economies of scale',
            'Regions, Availability Zones and edge locations',
            'Create an AWS Free Tier account and set a billing alarm',
          ],
          resources: [
            { label: 'AWS Skill Builder: Cloud Practitioner Essentials', href: 'https://skillbuilder.aws/', kind: 'video' },
            { label: 'AWS Free Tier', href: 'https://aws.amazon.com/free/', kind: 'practice' },
          ],
        },
        {
          title: 'Core services',
          when: 'Days 8–16',
          summary: 'The services that appear most in the exam, with a little hands-on practice for each.',
          tasks: [
            'Compute: EC2, Lambda, Elastic Beanstalk, containers (ECS/EKS)',
            'Storage: S3 storage classes, EBS, EFS, Glacier',
            'Databases: RDS, Aurora, DynamoDB',
            'Networking: VPC, Route 53, CloudFront',
            'Hands-on: host a static website on S3',
          ],
          resources: [{ label: 'AWS documentation', href: 'https://docs.aws.amazon.com/', kind: 'docs' }],
        },
        {
          title: 'Security, billing & support',
          when: 'Days 17–23',
          summary: 'The highest-weight domain plus pricing questions that are easy marks once you know them.',
          tasks: [
            'Shared responsibility model (who secures what)',
            'IAM users, groups, roles, policies and MFA',
            'Security services: Shield, WAF, GuardDuty, Inspector, KMS',
            'Pricing: on-demand, reserved, savings plans, spot',
            'Cost Explorer, Budgets, Pricing Calculator, support plans',
          ],
        },
        {
          title: 'Practice & book the exam',
          when: 'Days 24–30',
          summary: 'Timed practice, fix weak areas, then book your slot.',
          tasks: [
            'Take the official AWS practice question set',
            'Two full timed mock exams; review every wrong answer',
            'Revise the domain where you score lowest',
            'Book on the AWS Certification site (online proctored or test centre)',
          ],
          resources: [{ label: 'AWS Certification: Cloud Practitioner', href: 'https://aws.amazon.com/certification/certified-cloud-practitioner/', kind: 'docs' }],
        },
      ],
    },
    {
      type: 'text',
      id: 'next',
      title: 'After Cloud Practitioner',
      paragraphs: ['Cloud Practitioner proves you understand AWS. To get a cloud job, add one associate certification and hands-on projects:'],
      bullets: [
        'AWS Certified Solutions Architect – Associate: the most popular next step.',
        'AWS Certified Developer – Associate: if you enjoy coding.',
        'Build and deploy two projects (a web app on EC2 or Lambda, and a static site with CloudFront).',
      ],
    },
  ],
  mistakes: [
    'Memorising service names without knowing when to use each one.',
    'Ignoring billing and pricing. It is 12% of the exam and easy to score.',
    'Forgetting a billing alarm on the Free Tier and getting charged.',
    'Booking the exam before scoring well on full timed mocks.',
  ],
  faqs: [
    ['Is AWS Cloud Practitioner worth it for freshers?', 'Yes, as a first step. It shows initiative and cloud basics on your resume. Pair it with projects or an associate-level certification for cloud roles.'],
    ['Can I take the exam from home?', 'Yes. You can take it online with remote proctoring or at a Pearson VUE test centre.'],
    ['How long is the certification valid?', 'AWS certifications are valid for 3 years.'],
    ['Do I need coding for this exam?', 'No. The exam tests concepts, services, security and pricing, not coding.'],
  ],
  related: ['azure-az-900-roadmap', 'google-cloud-digital-leader-roadmap', 'full-stack-developer-roadmap'],
  course: { title: 'AWS', text: 'Learn core AWS services, deployment and cloud architecture live with a trainer, with hands-on labs.' },
  sources: [
    { label: 'AWS Certified Cloud Practitioner', href: 'https://aws.amazon.com/certification/certified-cloud-practitioner/' },
    { label: 'Official CLF-C02 exam guide', href: 'https://docs.aws.amazon.com/aws-certification/latest/examguides/cloud-practitioner-02.html' },
  ],
};

export default guide;
