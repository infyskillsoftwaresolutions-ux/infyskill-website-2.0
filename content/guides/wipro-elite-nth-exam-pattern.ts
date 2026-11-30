import type { Guide } from '@/lib/guides';

// Wipro does not publish exact counts. The 3-section, ~128-minute format below is what recent
// Elite NTH (also called NLTH) test-takers report; timings and counts vary by drive.
const guide: Guide = {
  slug: 'wipro-elite-nth-exam-pattern',
  category: 'exam',
  title: 'Wipro Elite NTH 2026: Exam Pattern, Essay & Coding Prep Plan',
  cardTitle: 'Wipro\nElite NTH',
  summary: 'The three sections of Wipro’s fresher test (aptitude, essay and coding), what each tests, and a 4-week plan to clear every cut-off.',
  description: 'Wipro Elite NTH (NLTH) 2026 exam pattern: aptitude, written communication essay and online programming sections, timings, syllabus and a 4-week prep plan.',
  updated: '2026-11-30',
  verified: { date: '2026-11-30', against: 'most recent drive reports (Wipro does not publish exact question counts)' },
  readMinutes: 10,
  duration: '4 weeks prep',
  level: 'Beginner',
  branches: [],
  years: [3, 4],
  keywords: ['wipro', 'elite', 'nth', 'nlth', 'national talent hunt', 'project engineer', 'essay', 'placement'],
  facts: [
    ['Total time', '~128 min'],
    ['Sections', '3'],
    ['Negative marking', 'None reported'],
    ['Mode', 'Online, proctored'],
    ['Fresher role', 'Project Engineer'],
  ],
  before: {
    who: 'Final-year engineering students and recent graduates applying to Wipro through Elite National Talent Hunt (NTH), on or off campus.',
    prerequisites: 'Class 10 level maths, clear written English, and one programming language (C, C++, Java or Python).',
  },
  sections: [
    {
      type: 'pattern',
      id: 'pattern',
      title: 'Exam pattern',
      note: 'Wipro does not publish exact question counts. *Figures are from recent test-takers and vary by drive. Each section is reported to have its own cut-off.',
      columns: ['Section', 'Questions*', 'Time*', 'Difficulty'],
      groups: [
        {
          name: 'Elite NTH online assessment (~128 min)',
          rows: [
            ['Aptitude: quant, logical & verbal', '~50', '48 min', 'Easy–Med'],
            ['Written communication (essay)', '1 essay', '20 min', 'Easy'],
            ['Online programming', '2 problems', '60 min', 'Medium'],
          ],
        },
      ],
    },
    {
      type: 'syllabus',
      id: 'syllabus',
      title: 'Syllabus by section',
      tabs: [
        {
          name: 'Quant',
          topics: [
            ['Percentages, profit & loss', 'high'],
            ['Time, speed & distance', 'high'],
            ['Time & work', 'medium'],
            ['Ratio, proportion & averages', 'medium'],
            ['Probability & P&C basics', 'medium'],
            ['Number system & LCM/HCF', 'low'],
          ],
        },
        {
          name: 'Logical',
          topics: [
            ['Coding–decoding', 'high'],
            ['Seating arrangement', 'high'],
            ['Blood relations & directions', 'medium'],
            ['Series & analogies', 'medium'],
            ['Syllogisms', 'low'],
          ],
        },
        {
          name: 'Verbal',
          topics: [
            ['Reading comprehension', 'high'],
            ['Error spotting & sentence correction', 'high'],
            ['Synonyms & antonyms', 'medium'],
            ['Sentence completion', 'medium'],
          ],
        },
        {
          name: 'Essay',
          topics: [
            ['Opinion essay on a general topic', 'high'],
            ['Grammar & spelling accuracy', 'high'],
            ['Clear structure: intro, 2–3 points, conclusion', 'medium'],
          ],
        },
        {
          name: 'Coding',
          topics: [
            ['Arrays & strings', 'high'],
            ['Loops, conditions & number logic', 'high'],
            ['Sorting & searching', 'medium'],
            ['Matrices', 'medium'],
            ['Basic recursion', 'low'],
          ],
        },
      ],
    },
    {
      type: 'text',
      id: 'essay',
      title: 'How to write the essay',
      paragraphs: [
        'The essay is the section students prepare least, and it is easy to lose. You get one topic (for example technology, education or the environment) and about 20 minutes. Recent test-takers report that grammar and spelling mistakes are penalised.',
      ],
      bullets: [
        'Plan for 2 minutes: one opening line with your view, two or three points, one closing line.',
        'Write about 200–300 words in short, simple sentences. Accuracy matters more than fancy words.',
        'Leave 2–3 minutes to read it again and fix spelling, tense and punctuation.',
        'Practise one timed essay every day in the week before the test.',
      ],
    },
    {
      type: 'plan',
      id: 'plan',
      title: '4-week preparation plan',
      steps: [
        ['Week 1', 'Quant basics + one verbal set every day.'],
        ['Week 2', 'Logical reasoning + coding fundamentals: loops, arrays, strings.'],
        ['Week 3', 'Two coding problems a day + one timed essay every other day.'],
        ['Week 4', 'Full timed mocks of all three sections, then revise your weakest one.'],
      ],
    },
    {
      type: 'text',
      id: 'eligibility',
      title: 'Eligibility (check every drive)',
      paragraphs: ['Wipro announces eligibility with each Elite NTH drive on its careers site. Recent drives have asked for:'],
      bullets: [
        'B.E/B.Tech (and for some drives M.E/M.Tech) in eligible branches, full-time courses only.',
        'Around 60% (or equivalent CGPA) in 10th, 12th and graduation.',
        'Backlog and education-gap rules as stated in that drive’s notification.',
      ],
    },
  ],
  mistakes: [
    'Treating the essay as a formality. A weak or error-filled essay can end your application even with good aptitude scores.',
    'Spending too long on one aptitude question. The section is fast-paced; mark an answer and move on.',
    'Writing code without testing edge cases (empty input, a single element, large numbers).',
    'Skipping the webcam and system check before an online proctored test.',
  ],
  faqs: [
    ['Is Wipro Elite NTH the same as NLTH?', 'Yes. Wipro’s fresher hiring test is called Elite National Talent Hunt (NTH) and is often written as NLTH. Both names refer to the same process.'],
    ['Is there negative marking?', 'Recent test-takers report no negative marking in the aptitude section, so attempt every question.'],
    ['Which languages are allowed in the coding section?', 'Commonly reported options are C, C++, Java and Python.'],
    ['What happens after the online test?', 'Candidates who clear all sections are called for a technical interview, followed by an HR interview.'],
  ],
  related: ['infosys-exam-pattern', 'accenture-exam-pattern', 'tcs-nqt-exam-pattern'],
  course: { title: 'Programming in Python', text: 'Build the coding basics Wipro tests, from loops to arrays and strings, live with a trainer.' },
  quiz: { title: 'Take a free placement mock test', text: 'Timed aptitude and reasoning practice with an instant score on InfyQuiz.' },
  sources: [
    { label: 'Wipro Elite National Talent Hunt', href: 'https://careers.wipro.com/elite' },
    { label: 'Wipro Careers', href: 'https://careers.wipro.com/' },
  ],
};

export default guide;
