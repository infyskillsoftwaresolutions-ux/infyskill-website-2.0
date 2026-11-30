import type { Guide } from '@/lib/guides';

const guide: Guide = {
  slug: 'sql-from-scratch',
  category: 'topic',
  title: 'SQL from Scratch: A 30-Day Plan for Placements and Data Jobs',
  cardTitle: 'SQL from\nScratch',
  summary: 'Learn SQL step by step, from SELECT to joins and window functions, with the query patterns interviewers actually ask.',
  description: 'Learn SQL from scratch in 30 days: SELECT, filtering, GROUP BY, joins, subqueries, CTEs and window functions, with practice sites and interview questions.',
  updated: '2026-11-30',
  readMinutes: 11,
  duration: '30 days',
  level: 'Beginner',
  branches: [],
  years: [1, 2, 3, 4],
  keywords: ['sql', 'mysql', 'postgresql', 'database', 'dbms', 'queries', 'joins', 'interview'],
  facts: [
    ['Duration', '30 days'],
    ['Level', 'Beginner'],
    ['Daily time', '1 hour'],
    ['Target', '~100 queries'],
    ['Used in', 'Developer, data & testing roles'],
  ],
  before: {
    who: 'Any student. SQL is asked in developer, data analyst and testing interviews, and in the technical round of most service companies.',
    prerequisites: 'None. Install MySQL or PostgreSQL, or practise in a free online SQL editor.',
  },
  sections: [
    {
      type: 'roadmap',
      id: 'roadmap',
      title: 'The 30-day plan',
      phases: [
        {
          title: 'Basics',
          when: 'Days 1–5',
          summary: 'What a database is, and your first queries.',
          tasks: [
            'Tables, rows, columns, primary keys',
            'SELECT, WHERE, ORDER BY, LIMIT',
            'Operators: AND, OR, IN, BETWEEN, LIKE, IS NULL',
            'Solve 20 simple queries',
          ],
          resources: [
            { label: 'SQLBolt interactive lessons', href: 'https://sqlbolt.com/', kind: 'practice' },
            { label: 'Practise in InfySkill Code Editor', href: '/code-editor', kind: 'tool' },
          ],
        },
        {
          title: 'Aggregation',
          when: 'Days 6–10',
          summary: 'Summarise data: the most common interview topic.',
          tasks: ['COUNT, SUM, AVG, MIN, MAX', 'GROUP BY and HAVING', 'DISTINCT and CASE WHEN', 'Solve 20 grouping questions'],
        },
        {
          title: 'Joins',
          when: 'Days 11–17',
          summary: 'Combine tables, the skill that separates beginners from job-ready.',
          tasks: ['INNER, LEFT, RIGHT and FULL joins', 'Self join (employee–manager questions)', 'Joining three or more tables', 'Solve 25 join questions'],
        },
        {
          title: 'Subqueries, CTEs & window functions',
          when: 'Days 18–24',
          summary: 'The advanced patterns behind “second highest salary” and “top N per group”.',
          tasks: ['Subqueries in WHERE and FROM', 'Common table expressions (WITH)', 'ROW_NUMBER, RANK, DENSE_RANK', 'Running totals with SUM() OVER'],
        },
        {
          title: 'Design & interview prep',
          when: 'Days 25–30',
          summary: 'Database design questions and timed practice.',
          tasks: [
            'Normalisation (1NF, 2NF, 3NF) and keys',
            'CREATE, INSERT, UPDATE, DELETE, ALTER',
            'Indexes and transactions (ACID) in simple words',
            'Solve the classic interview list below under time',
          ],
        },
      ],
    },
    {
      type: 'text',
      id: 'classics',
      title: 'Classic SQL interview questions',
      paragraphs: ['Practise these until you can write them without looking:'],
      bullets: [
        'Find the second highest salary (with and without LIMIT).',
        'Find duplicate rows in a table.',
        'Show employees who earn more than their manager (self join).',
        'Top 3 earners in each department (window function).',
        'Departments with no employees (LEFT JOIN … IS NULL).',
        'Difference between WHERE and HAVING, DELETE and TRUNCATE, UNION and UNION ALL.',
      ],
    },
  ],
  mistakes: [
    'Memorising queries instead of understanding joins. Draw the tables on paper first.',
    'Forgetting NULL behaviour: NULL = NULL is not true; use IS NULL.',
    'Using GROUP BY without understanding which columns can be selected.',
    'Only reading. Type and run every query yourself.',
  ],
  faqs: [
    ['MySQL or PostgreSQL?', 'Either. Basic SQL is almost the same in both. MySQL is common in Indian company tests; PostgreSQL is popular in startups.'],
    ['Is SQL enough for a data analyst job?', 'It is the most important skill, but add Excel and a BI tool such as Power BI. See the Data Analyst roadmap.'],
    ['Do developers need SQL?', 'Yes. Almost every backend, full stack and testing role uses a database, and SQL is asked in technical interviews.'],
  ],
  related: ['data-analyst-roadmap', 'java-developer-roadmap', 'interview-preparation-guide'],
  course: { title: 'Data Analysis', text: 'Learn SQL, Excel, Python and dashboards live with a trainer, using real business datasets.' },
};

export default guide;
