import type { Guide } from '@/lib/guides';

const guide: Guide = {
  slug: 'quantitative-aptitude-guide',
  category: 'topic',
  title: 'Quantitative Aptitude for Placements: Every Topic, in the Right Order',
  cardTitle: 'Aptitude\nZero to Hero',
  summary: 'The quant topics that appear in TCS, Infosys, Wipro and Accenture tests, how much each matters, and a 6-week plan with shortcuts.',
  description: 'Quantitative aptitude for placement tests: topic list with importance, a 6-week plan, shortcuts and practice tips for TCS, Infosys, Wipro and Accenture.',
  updated: '2026-11-30',
  readMinutes: 12,
  duration: '6 weeks',
  level: 'Beginner',
  branches: [],
  years: [2, 3, 4],
  keywords: ['aptitude', 'quant', 'quantitative', 'maths', 'placement', 'tcs', 'infosys', 'wipro', 'accenture', 'reasoning'],
  facts: [
    ['Duration', '6 weeks'],
    ['Level', 'Beginner'],
    ['Daily time', '1–1.5 hours'],
    ['Target', '~600 questions'],
    ['Used in', 'Almost every placement test'],
  ],
  before: {
    who: 'Pre-final and final-year students preparing for company online tests, especially if maths is not your strength.',
    prerequisites: 'Class 10 maths. If you are weak at percentages, fractions or ratios, start there.',
  },
  sections: [
    {
      type: 'syllabus',
      id: 'topics',
      title: 'Topics and how much they matter',
      tabs: [
        {
          name: 'Arithmetic',
          topics: [
            ['Percentages', 'high'],
            ['Profit, loss & discount', 'high'],
            ['Ratio, proportion & partnership', 'high'],
            ['Averages & ages', 'medium'],
            ['Simple & compound interest', 'medium'],
            ['Mixtures & alligation', 'medium'],
          ],
        },
        {
          name: 'Time & work',
          topics: [
            ['Time & work', 'high'],
            ['Pipes & cisterns', 'medium'],
            ['Time, speed & distance', 'high'],
            ['Trains, boats & streams', 'medium'],
          ],
        },
        {
          name: 'Numbers',
          topics: [
            ['Number system & divisibility', 'high'],
            ['LCM & HCF', 'medium'],
            ['Remainders', 'medium'],
            ['Series & progressions', 'medium'],
          ],
        },
        {
          name: 'Counting & data',
          topics: [
            ['Permutation & combination', 'high'],
            ['Probability', 'high'],
            ['Data interpretation (tables, charts)', 'high'],
            ['Geometry & mensuration', 'low'],
          ],
        },
      ],
    },
    {
      type: 'roadmap',
      id: 'roadmap',
      title: 'The 6-week plan',
      phases: [
        {
          title: 'Foundations',
          when: 'Week 1',
          summary: 'Speed up basic calculation. Everything else builds on this.',
          tasks: ['Tables to 20, squares to 30, cubes to 15', 'Fractions ↔ percentages (1/8 = 12.5%)', 'Percentages and percentage change', '50 practice questions'],
        },
        {
          title: 'Commercial maths',
          when: 'Week 2',
          summary: 'The highest-scoring block in most tests.',
          tasks: ['Profit, loss and discount', 'Simple and compound interest', 'Ratio, proportion and partnership', '100 practice questions'],
        },
        {
          title: 'Time-based problems',
          when: 'Week 3',
          summary: 'Learn the LCM method for work and the relative-speed idea for distance.',
          tasks: ['Time and work (LCM method)', 'Pipes and cisterns', 'Time, speed and distance', 'Trains, boats and streams'],
        },
        {
          title: 'Numbers & counting',
          when: 'Week 4',
          summary: 'Topics where advanced sections pick their hard questions.',
          tasks: ['Number system, divisibility, remainders', 'LCM and HCF', 'Permutation and combination', 'Probability'],
        },
        {
          title: 'Data interpretation & mixed sets',
          when: 'Week 5',
          summary: 'Read tables and charts fast, and switch between topics.',
          tasks: ['Bar, pie and line chart questions', 'Averages, mixtures and ages', 'Two mixed 30-question sets'],
        },
        {
          title: 'Timed mocks',
          when: 'Week 6',
          summary: 'Practise like the real test.',
          tasks: ['Three full timed mocks', 'Make a list of your weak topics', 'Re-solve every question you got wrong'],
          resources: [{ label: 'Practise on InfyQuiz', href: 'https://iq.infyskill.com', kind: 'quiz' }],
        },
      ],
    },
    {
      type: 'text',
      id: 'tips',
      title: 'Test-day tips',
      bullets: [
        'Do the questions you are sure about first; mark the rest and come back.',
        'Check whether the test has negative marking. If not, never leave a question blank.',
        'Use options: substitute answers back into the question when the algebra is long.',
        'Watch units (km/h vs m/s, months vs years); many wrong answers come from this.',
      ],
    },
  ],
  mistakes: [
    'Jumping to shortcuts before understanding the basic method.',
    'Practising without a timer. Placement tests give about a minute per question.',
    'Skipping data interpretation. It is easy marks once you are fast at percentages.',
    'Not revising formulas. Keep a one-page formula sheet and read it daily.',
  ],
  faqs: [
    ['How many questions should I practise?', 'Around 500–600 well-understood questions across all topics is enough for most service company tests.'],
    ['Which topics are most important?', 'Percentages, profit and loss, ratios, time and work, time–speed–distance, probability and data interpretation appear most often.'],
    ['I am weak in maths. Can I still clear aptitude rounds?', 'Yes. Aptitude tests use class 10 level maths. Strong basics and daily timed practice matter more than talent.'],
  ],
  related: ['tcs-nqt-exam-pattern', 'infosys-exam-pattern', 'interview-preparation-guide'],
  quiz: { title: 'Take a free aptitude mock test', text: 'Timed quant and reasoning practice with an instant score on InfyQuiz.' },
};

export default guide;
