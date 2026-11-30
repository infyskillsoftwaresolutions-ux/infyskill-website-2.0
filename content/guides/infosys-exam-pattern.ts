import type { Guide } from '@/lib/guides';

// Infosys does not publish its test pattern. Section sizes and timings below are from recent
// test-taker reports and differ between drives; re-check each hiring season.
// HackWithInfy details: official page infosys.com/careers/hackwithinfy.html (checked 30 Nov 2026).
const guide: Guide = {
  slug: 'infosys-exam-pattern',
  category: 'exam',
  title: 'Infosys 2026: Exam Pattern for System Engineer, DSE & Specialist Programmer',
  cardTitle: 'Infosys\nSE · DSE · SP',
  summary: 'The online test sections for System Engineer, the coding test for DSE and Specialist Programmer, the HackWithInfy route, and a 4-week prep plan.',
  description: 'Infosys 2026 exam pattern: System Engineer test sections, pseudocode and puzzles, DSE and Specialist Programmer coding test, HackWithInfy and a prep plan.',
  updated: '2026-11-30',
  verified: { date: '2026-11-30', against: 'official HackWithInfy page and recent drive reports (Infosys does not publish the test pattern)' },
  readMinutes: 12,
  duration: '4 weeks prep',
  level: 'Beginner',
  branches: [],
  years: [3, 4],
  keywords: ['infosys', 'system engineer', 'specialist programmer', 'sp', 'dse', 'digital specialist engineer', 'hackwithinfy', 'pseudocode', 'placement'],
  facts: [
    ['Roles', 'SE · DSE · SP'],
    ['SE test', '~100 min'],
    ['SP / DSE test', '~3 hours coding'],
    ['Negative marking', 'None reported'],
    ['Mode', 'Online, proctored'],
  ],
  before: {
    who: 'Pre-final and final-year engineering and MCA students applying to Infosys on campus, off campus or through HackWithInfy.',
    prerequisites: 'Class 10 level maths, basic English, and one programming language (C, C++, Java or Python). SP and DSE need strong DSA.',
  },
  sections: [
    {
      type: 'text',
      id: 'roles',
      title: 'Three roles, two kinds of test',
      paragraphs: [
        'Infosys hires freshers into three main roles. Which test you take depends on the role you are considered for:',
      ],
      bullets: [
        'System Engineer (SE): the main fresher role. Aptitude-style online test with reasoning, maths, verbal, pseudocode and puzzles.',
        'Digital Specialist Engineer (DSE): higher package. Coding-focused test, then a technical interview.',
        'Specialist Programmer (SP): highest fresher package. The hardest coding test, then technical interviews on DSA and problem solving.',
      ],
    },
    {
      type: 'pattern',
      id: 'pattern',
      title: 'Exam pattern',
      note: 'Infosys does not publish question counts or timings, and they change between drives. *Figures are from recent test-takers. Sectional cut-offs are reported, so do not skip any section.',
      columns: ['Section', 'Questions*', 'Time*', 'Difficulty'],
      groups: [
        {
          name: 'System Engineer online test (~100 min)',
          rows: [
            ['Logical Reasoning', '~15', '25 min', 'Medium'],
            ['Mathematical Ability', '~10', '35 min', 'Hard'],
            ['Verbal Ability', '~20', '20 min', 'Easy–Med'],
            ['Pseudocode', '~5', '10 min', 'Medium'],
            ['Puzzle Solving', '~4', '10 min', 'Medium'],
          ],
        },
        {
          name: 'DSE / Specialist Programmer test (~3 hours)',
          rows: [['Coding (easy, medium, hard)', '3 problems', '180 min', 'Hard']],
        },
      ],
    },
    {
      type: 'syllabus',
      id: 'syllabus',
      title: 'Syllabus by section',
      tabs: [
        {
          name: 'Reasoning',
          topics: [
            ['Seating & arrangement puzzles', 'high'],
            ['Data sufficiency', 'high'],
            ['Syllogisms & statements', 'medium'],
            ['Blood relations & directions', 'medium'],
            ['Coding–decoding & series', 'medium'],
            ['Visual / non-verbal reasoning', 'low'],
          ],
        },
        {
          name: 'Maths',
          topics: [
            ['Permutation, combination & probability', 'high'],
            ['Number system & remainders', 'high'],
            ['Time & work, time & distance', 'medium'],
            ['Percentages, profit & loss', 'medium'],
            ['Ratios, mixtures & averages', 'medium'],
            ['Geometry & mensuration', 'low'],
          ],
        },
        {
          name: 'Verbal',
          topics: [
            ['Reading comprehension', 'high'],
            ['Sentence correction & error spotting', 'high'],
            ['Fill in the blanks (grammar)', 'medium'],
            ['Para jumbles & sentence ordering', 'medium'],
            ['Vocabulary', 'low'],
          ],
        },
        {
          name: 'Pseudocode',
          topics: [
            ['Output tracing: loops & conditions', 'high'],
            ['Recursion', 'high'],
            ['Arrays & strings', 'medium'],
            ['Bitwise operators', 'medium'],
            ['Basic OOP & data structures', 'low'],
          ],
        },
        {
          name: 'SP / DSE coding',
          topics: [
            ['Dynamic programming', 'high'],
            ['Graphs (BFS, DFS, shortest path)', 'high'],
            ['Greedy & sorting', 'medium'],
            ['Arrays, strings & hashing', 'medium'],
            ['Binary search & two pointers', 'medium'],
            ['Trees & heaps', 'medium'],
          ],
        },
      ],
    },
    {
      type: 'text',
      id: 'hackwithinfy',
      title: 'HackWithInfy: the fast route to SP and DSE',
      paragraphs: [
        'HackWithInfy is Infosys’s national coding contest for engineering students. HackWithInfy 2026 is open to students graduating in 2027: online qualifiers run in March, a face-to-face round in April, and the Grand Finale in November.',
        'Strong performers can earn a pre-placement interview (PPI) for SP and DSE roles. If you are in pre-final year and enjoy coding, register: it is the best-paid entry into Infosys.',
      ],
    },
    {
      type: 'plan',
      id: 'plan',
      title: '4-week preparation plan',
      steps: [
        ['Week 1', 'Reasoning puzzles and data sufficiency + one verbal set every day.'],
        ['Week 2', 'Maths: P&C, probability, number system. Infosys maths is the toughest section.'],
        ['Week 3', 'Pseudocode output questions daily + coding basics (arrays, strings, recursion).'],
        ['Week 4', 'Full timed mocks of the 100-minute test. SP/DSE aspirants: one medium and one hard problem a day.'],
      ],
    },
    {
      type: 'text',
      id: 'eligibility',
      title: 'Eligibility (check every drive)',
      paragraphs: ['Infosys sets eligibility per drive, so read the notification on the Infosys careers site before you apply. Recent drives have asked for:'],
      bullets: [
        'B.E/B.Tech, M.E/M.Tech, MCA or M.Sc (CS/IT) in the batch the drive is hiring for.',
        'Around 60% (or equivalent CGPA) in 10th, 12th/diploma and graduation.',
        'No active backlogs at the time of the test.',
      ],
    },
  ],
  mistakes: [
    'Skipping Mathematical Ability because it is hard. Sectional cut-offs mean you need a minimum score in every section.',
    'Ignoring pseudocode. It is only a few questions but easy marks if you practise tracing code by hand.',
    'Applying only for System Engineer. If you can code well, aim for SP/DSE through HackWithInfy or the coding test.',
    'Preparing only from old papers. Section sizes change between drives.',
  ],
  faqs: [
    ['Is there negative marking in the Infosys test?', 'Recent test-takers report no negative marking, so attempt every question. Check the instructions on the test screen.'],
    ['What is the difference between SE, DSE and SP?', 'System Engineer is the main fresher role. Digital Specialist Engineer and Specialist Programmer are higher-paid roles that need strong coding and DSA, and are selected through a harder coding test.'],
    ['Which language can I use for coding?', 'Common choices are C, C++, Java and Python. Use the language you are fastest and most accurate in.'],
    ['Who can take part in HackWithInfy 2026?', 'According to Infosys, HackWithInfy 2026 is for engineering students graduating in 2027.'],
  ],
  related: ['tcs-nqt-exam-pattern', 'wipro-elite-nth-exam-pattern', 'accenture-exam-pattern'],
  course: { title: 'DSA with Python', text: 'Aiming for SP or DSE? Learn data structures, algorithms and interview problem solving live with a trainer.' },
  quiz: { title: 'Take a free placement mock test', text: 'Timed aptitude and reasoning practice with an instant score on InfyQuiz.' },
  sources: [
    { label: 'Infosys HackWithInfy', href: 'https://www.infosys.com/careers/hackwithinfy.html' },
    { label: 'Infosys Careers', href: 'https://www.infosys.com/careers/' },
  ],
};

export default guide;
