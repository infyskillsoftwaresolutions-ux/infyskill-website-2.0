import type { Guide } from '@/lib/guides';

const guide: Guide = {
  slug: 'full-stack-developer-roadmap',
  category: 'roadmap',
  title: 'Full Stack Developer Roadmap 2026: From Zero to Job-Ready',
  cardTitle: 'Full Stack\nRoadmap',
  summary: 'A clear 24-week plan: what to learn, in what order, where to practise and what to build at each step.',
  description: 'Step-by-step Full Stack Developer roadmap for students: HTML, CSS, JavaScript, React, Node.js, SQL and deployment in 24 weeks, with free resources and projects.',
  updated: '2026-11-30',
  readMinutes: 14,
  duration: '6 months',
  level: 'Beginner',
  branches: [],
  years: [2, 3, 4],
  featured: true,
  keywords: ['web development', 'mern', 'react', 'node', 'javascript', 'frontend', 'backend'],
  facts: [
    ['Duration', '6 months'],
    ['Level', 'Beginner'],
    ['Daily time', '2–3 hours'],
    ['Best for', 'Any branch · 2nd–4th year'],
    ['Job roles', 'Full Stack · Frontend · Backend'],
  ],
  before: {
    who: 'Students with little or no coding background who want a web developer job, from any branch.',
    prerequisites: 'A laptop, basic English and about 2 hours a day. No prior coding is needed.',
  },
  sections: [
    {
      type: 'roadmap',
      id: 'roadmap',
      title: 'The roadmap',
      phases: [
        {
          title: 'Web basics',
          when: 'Weeks 1–4',
          summary: 'How the web works, HTML structure, CSS layouts and responsive design.',
          tasks: [
            'How the web works: browser, server, HTTP, domain',
            'HTML: tags, forms, tables, semantic layout',
            'CSS: box model, Flexbox, Grid, media queries',
            'Build: your personal portfolio page',
          ],
          resources: [
            { label: 'MDN: Learn web development', href: 'https://developer.mozilla.org/en-US/docs/Learn_web_development', kind: 'docs' },
            { label: 'freeCodeCamp Responsive Web Design', href: 'https://www.freecodecamp.org/learn', kind: 'practice' },
            { label: 'InfySkill Portfolio Builder', href: '/portfolio-builder', kind: 'tool' },
          ],
        },
        {
          title: 'JavaScript & Git',
          when: 'Weeks 5–9',
          summary: 'Programming fundamentals in JavaScript, the DOM, and version control with Git and GitHub.',
          tasks: [
            'Variables, conditions, loops, functions, arrays, objects',
            'DOM manipulation and events',
            'Async JavaScript: promises, async/await, fetch, APIs',
            'Git basics: commit, branch, merge, push to GitHub',
            'Build: a weather app using a public API',
          ],
          resources: [
            { label: 'javascript.info', href: 'https://javascript.info/', kind: 'docs' },
            { label: 'Practise in InfySkill Code Editor', href: '/code-editor', kind: 'tool' },
            { label: 'Git handbook', href: 'https://git-scm.com/book/en/v2', kind: 'docs' },
          ],
        },
        {
          title: 'React frontend',
          when: 'Weeks 10–14',
          summary: 'Build interactive interfaces with components, state and routing.',
          tasks: [
            'Components, props and JSX',
            'State, events and forms',
            'Effects and fetching data from APIs',
            'Routing between pages',
            'Build: a movie or recipe search app',
          ],
          resources: [
            { label: 'react.dev: Learn React', href: 'https://react.dev/learn', kind: 'docs' },
            { label: 'The Odin Project', href: 'https://www.theodinproject.com/', kind: 'practice' },
          ],
        },
        {
          title: 'Node.js, APIs & databases',
          when: 'Weeks 15–20',
          summary: 'Write your own back end, store data in a database and secure it with login.',
          tasks: [
            'Node.js and Express: routes, middleware, REST APIs',
            'SQL basics: tables, joins, indexes (PostgreSQL or MySQL)',
            'MongoDB basics and when to choose SQL vs NoSQL',
            'Authentication: hashing passwords, sessions or JWT',
            'Build: a full stack to-do or expense tracker with login',
          ],
          resources: [
            { label: 'Node.js: Learn', href: 'https://nodejs.org/en/learn', kind: 'docs' },
            { label: 'SQLBolt interactive lessons', href: 'https://sqlbolt.com/', kind: 'practice' },
          ],
        },
        {
          title: 'Deploy, DSA & interview prep',
          when: 'Weeks 21–24',
          summary: 'Put your projects online, polish your resume and prepare for coding rounds.',
          tasks: [
            'Deploy front end and back end (Vercel, Render or similar)',
            'Environment variables and basic security',
            'Core DSA: arrays, strings, hashing, recursion (easy problems)',
            'Resume and GitHub profile with 3 strong projects',
            'Mock interviews: JavaScript, React and project questions',
          ],
          resources: [
            { label: 'InfySkill Resume Builder', href: '/resume-builder', kind: 'tool' },
            { label: 'DSA from scratch guide', href: '/guides/dsa-from-scratch', kind: 'docs' },
            { label: 'Quiz yourself on InfyQuiz', href: 'https://iq.infyskill.com', kind: 'quiz' },
          ],
        },
      ],
    },
    {
      type: 'text',
      id: 'projects',
      title: 'Projects to build',
      paragraphs: ['Recruiters look at what you built more than what you watched. Aim for three projects that grow in difficulty:'],
      bullets: [
        'Portfolio website: responsive, deployed, with your projects and resume.',
        'API-based React app: search, filters, loading and error states.',
        'Full stack app with login and a database, such as an expense tracker, job board or college event portal.',
      ],
    },
  ],
  mistakes: [
    'Jumping to React before you are comfortable with plain JavaScript.',
    'Only watching tutorials. Build something at the end of every phase.',
    'Skipping Git. Recruiters check your GitHub profile.',
    'Learning five frameworks at once. Go deep on one stack first.',
  ],
  faqs: [
    ['Can a non-CSE student follow this roadmap?', 'Yes. Everything starts from zero. Many ECE, EEE and Mechanical students move into web development by building projects consistently.'],
    ['Do I need DSA for full stack jobs?', 'For service companies and most startups, basic DSA (arrays, strings, hashing) is enough to clear coding rounds. Product companies expect more, so continue DSA alongside.'],
    ['MERN or Java full stack?', 'Both are in demand. MERN (JavaScript everywhere) is faster to start. If you already know Java, follow the Java Developer roadmap and add React.'],
    ['Is 6 months enough?', 'At 2–3 hours a day with projects, 6 months is enough to be ready for fresher roles. Going faster or slower is fine; finish every phase project before moving on.'],
  ],
  related: ['java-developer-roadmap', 'dsa-from-scratch', 'tcs-nqt-exam-pattern'],
  course: { title: 'Full Stack Web Development', text: 'Follow this roadmap with a live trainer: front end, back end and databases, with projects and a certificate.' },
};

export default guide;
