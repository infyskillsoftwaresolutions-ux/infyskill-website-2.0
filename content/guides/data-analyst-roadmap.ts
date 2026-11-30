import type { Guide } from '@/lib/guides';

const guide: Guide = {
  slug: 'data-analyst-roadmap',
  category: 'roadmap',
  title: 'Become a Data Analyst: Excel → SQL → Power BI → Python',
  cardTitle: 'Data Analyst\nRoadmap',
  summary: 'Four phases, 16 weeks. The most beginner-friendly tech career, open to students from any branch.',
  description: 'Data Analyst roadmap for students: Excel, SQL, Power BI and Python in 16 weeks, with portfolio projects and free resources. Suitable for any branch.',
  updated: '2026-11-30',
  readMinutes: 10,
  duration: '4 months',
  level: 'Beginner',
  branches: [],
  years: [1, 2, 3, 4],
  keywords: ['data analysis', 'excel', 'sql', 'power bi', 'tableau', 'python', 'pandas'],
  facts: [
    ['Duration', '4 months'],
    ['Level', 'Beginner'],
    ['Daily time', '1.5–2 hours'],
    ['Best for', 'Any branch · any year'],
    ['Job roles', 'Data / Business Analyst'],
  ],
  before: {
    who: 'Students from any branch (including non-CSE) who enjoy numbers and want a tech job without heavy coding.',
    prerequisites: 'Basic maths (percentages, averages) and a laptop. No coding needed to start.',
  },
  sections: [
    {
      type: 'roadmap',
      id: 'roadmap',
      title: 'The roadmap',
      phases: [
        {
          title: 'Excel & statistics basics',
          when: 'Weeks 1–3',
          summary: 'The tool every analyst uses daily, and the statistics behind reports.',
          tasks: ['Formulas: IF, VLOOKUP/XLOOKUP, SUMIFS', 'Pivot tables and charts', 'Mean, median, standard deviation, percentiles', 'Build: a sales dashboard in Excel'],
        },
        {
          title: 'SQL',
          when: 'Weeks 4–7',
          summary: 'Pull and combine data from databases, asked in every analyst interview.',
          tasks: ['SELECT, WHERE, ORDER BY', 'GROUP BY and aggregates', 'JOINs', 'Subqueries, CTEs and window functions', 'Solve 50 SQL problems'],
          resources: [{ label: 'SQLBolt interactive lessons', href: 'https://sqlbolt.com/', kind: 'practice' }],
        },
        {
          title: 'Power BI',
          when: 'Weeks 8–11',
          summary: 'Turn data into interactive dashboards for managers.',
          tasks: ['Import and clean data (Power Query)', 'Data modelling and relationships', 'DAX basics: measures and calculated columns', 'Build: an HR or e-commerce dashboard'],
          resources: [{ label: 'Microsoft Learn: Power BI', href: 'https://learn.microsoft.com/en-us/training/powerplatform/power-bi', kind: 'docs' }],
        },
        {
          title: 'Python for analysis & portfolio',
          when: 'Weeks 12–16',
          summary: 'Automate analysis and publish projects recruiters can see.',
          tasks: ['Python basics', 'pandas: load, clean, group and merge data', 'Charts with matplotlib or seaborn', 'Two end-to-end case studies on public datasets', 'Resume and portfolio'],
          resources: [
            { label: 'Kaggle Learn: Python & pandas', href: 'https://www.kaggle.com/learn', kind: 'practice' },
            { label: 'InfySkill Portfolio Builder', href: '/portfolio-builder', kind: 'tool' },
          ],
        },
      ],
    },
  ],
  mistakes: [
    'Starting with Python and skipping Excel and SQL, which most jobs use first.',
    'Building dashboards without a business question behind them.',
    'Using only practice datasets. Pick real public data your interviewer will find interesting.',
  ],
  faqs: [
    ['Can a Mechanical or Civil student become a data analyst?', 'Yes. Data analysis is one of the easiest tech careers to enter from any branch.'],
    ['Power BI or Tableau?', 'Both are good. Power BI is more common in Indian job posts and is free to start on Windows.'],
    ['Do I need machine learning?', 'Not for analyst roles. Machine learning is for data scientists; learn it later if you want to move into that role.'],
  ],
  related: ['aws-cloud-practitioner-roadmap', 'dsa-from-scratch', 'tcs-nqt-exam-pattern'],
  course: { title: 'Data Analysis', text: 'Learn Excel, SQL, Python and dashboards live with a trainer, using real business datasets.' },
};

export default guide;
