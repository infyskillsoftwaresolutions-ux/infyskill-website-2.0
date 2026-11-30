import type { Guide } from '@/lib/guides';

// Timings: TCS NQT hiring page (as reported Oct 2026). Question counts are NOT published by TCS;
// the numbers below are approximate, from recent test-takers. Re-check before each hiring season.
const guide: Guide = {
  slug: 'tcs-nqt-exam-pattern',
  category: 'exam',
  title: 'TCS NQT 2026: Exam Pattern, Syllabus & 4-Week Prep Plan',
  cardTitle: 'TCS NQT\n2026',
  summary: 'Every section, time limit and topic of TCS NQT, plus exactly how to prepare if you are starting from zero.',
  description: 'TCS NQT 2026 exam pattern: Foundation and Advanced sections, timings, syllabus with topic weightage, eligibility and a 4-week preparation plan.',
  updated: '2026-11-30',
  verified: { date: '2026-11-30', against: 'TCS iON NQT page and recent test-taker reports' },
  readMinutes: 12,
  duration: '4 weeks prep',
  level: 'Beginner',
  branches: [],
  years: [3, 4],
  featured: true,
  keywords: ['tcs', 'nqt', 'ninja', 'digital', 'prime', 'placement', 'aptitude', 'tcs ion'],
  facts: [
    ['Total time', '190 min'],
    ['Parts', 'Foundation + Advanced'],
    ['Negative marking', 'None'],
    ['Score validity', '2 years'],
    ['Mode', 'TCS iON centres'],
  ],
  before: {
    who: 'Pre-final and final-year students (and recent graduates) applying to TCS through the National Qualifier Test.',
    prerequisites: 'Class 10 level maths, basic English, and one programming language (C, C++, Java or Python) for the coding part.',
  },
  sections: [
    {
      type: 'pattern',
      id: 'pattern',
      title: 'Exam pattern',
      note: 'TCS publishes section timings but not question counts. *Question counts are approximate, based on recent tests.',
      columns: ['Section', 'Questions*', 'Time', 'Difficulty'],
      groups: [
        {
          name: 'Part A · Foundation (75 min)',
          rows: [
            ['Numerical Ability', '~20', '25 min', 'Easy–Med'],
            ['Verbal Ability', '~25', '25 min', 'Easy'],
            ['Reasoning Ability', '~20', '25 min', 'Medium'],
          ],
        },
        {
          name: 'Part B · Advanced (115 min)',
          rows: [
            ['Advanced Quantitative & Reasoning', '~15', '25 min', 'Hard'],
            ['Advanced Coding', '2–3 problems', '90 min', 'Hard'],
          ],
        },
      ],
    },
    {
      type: 'text',
      id: 'roles',
      title: 'Ninja, Digital and Prime',
      paragraphs: [
        'Your NQT score decides which interview you are called for. Foundation performance is used for Ninja roles. Digital and Prime roles (higher packages) need a strong Advanced section, especially coding.',
        'Always attempt the Advanced part, even if you are aiming for Ninja. It can only improve your chances.',
      ],
    },
    {
      type: 'syllabus',
      id: 'syllabus',
      title: 'Syllabus by section',
      tabs: [
        {
          name: 'Numerical',
          topics: [
            ['Percentages, profit & loss', 'high'],
            ['Time, speed & distance', 'high'],
            ['Time & work', 'high'],
            ['Ratio, proportion & averages', 'medium'],
            ['Number system, LCM & HCF', 'medium'],
            ['Permutation, combination & probability', 'medium'],
            ['Data interpretation', 'high'],
            ['Simple & compound interest', 'low'],
          ],
        },
        {
          name: 'Verbal',
          topics: [
            ['Reading comprehension', 'high'],
            ['Sentence completion & fill in the blanks', 'high'],
            ['Error spotting & sentence correction', 'medium'],
            ['Para jumbles', 'medium'],
            ['Synonyms, antonyms & vocabulary', 'low'],
          ],
        },
        {
          name: 'Reasoning',
          topics: [
            ['Seating arrangement', 'high'],
            ['Coding–decoding', 'medium'],
            ['Blood relations & directions', 'medium'],
            ['Number & letter series', 'high'],
            ['Syllogisms & statements', 'medium'],
            ['Visual / non-verbal reasoning', 'low'],
          ],
        },
        {
          name: 'Coding',
          topics: [
            ['Arrays & strings', 'high'],
            ['Loops, conditions & math logic', 'high'],
            ['Sorting & searching', 'medium'],
            ['Hashing / frequency counting', 'medium'],
            ['Recursion & basic dynamic programming', 'low'],
            ['Input/output handling (stdin)', 'high'],
          ],
        },
      ],
    },
    {
      type: 'plan',
      id: 'plan',
      title: '4-week preparation plan',
      steps: [
        ['Week 1', 'Quant basics (percentages, ratios, TSD) + one verbal set every day.'],
        ['Week 2', 'Reasoning topics + coding fundamentals: loops, arrays, strings.'],
        ['Week 3', 'Advanced quant + two coding problems a day with stdin input.'],
        ['Week 4', 'Full timed mock tests, then revise your three weakest topics.'],
      ],
    },
    {
      type: 'text',
      id: 'eligibility',
      title: 'Eligibility (check every drive)',
      paragraphs: ['TCS sets eligibility per hiring drive, so read the notification on TCS NextStep before you register. Recent drives have asked for:'],
      bullets: [
        'B.E/B.Tech, M.E/M.Tech, MCA or M.Sc in eligible branches, full-time courses only.',
        'Around 60% (or equivalent CGPA) throughout 10th, 12th/diploma and graduation.',
        'No pending backlogs at the time of joining.',
        'Education gap, if any, declared and within the limit set for the drive.',
      ],
    },
  ],
  mistakes: [
    'Skipping the Advanced section. It is your only route to Digital and Prime.',
    'Practising coding without reading input from stdin. The TCS compiler expects exact input/output.',
    'Spending too long on one quant question. There is no negative marking, so mark an answer and move on.',
    'Preparing from old patterns only. Check the latest notification before the exam.',
  ],
  faqs: [
    ['Is there negative marking in TCS NQT?', 'No. TCS iON states there is no negative marking, so attempt every question.'],
    ['How long is the NQT score valid?', 'The NQT score is valid for 2 years from the date the result is published.'],
    ['Which languages are allowed in the coding section?', 'Recent tests have allowed C, C++, Java, Python and Perl. Use the language you are fastest in.'],
    ['Can I retake TCS NQT to improve my score?', 'Yes. NQT is held regularly and you can take it again; check the current rules on the TCS iON NQT page.'],
  ],
  related: ['infosys-exam-pattern', 'wipro-elite-nth-exam-pattern', 'accenture-exam-pattern'],
  course: { title: 'Programming in Java', text: 'Need a strong coding base for the Advanced section? Learn Java and problem solving live with a trainer.' },
  quiz: { title: 'Take a free placement mock test', text: 'Timed aptitude and reasoning practice with an instant score on InfyQuiz.' },
  sources: [
    { label: 'TCS iON National Qualifier Test', href: 'https://www.tcsion.com/hub/national-qualifier-test/' },
    { label: 'TCS NextStep (registration)', href: 'https://nextstep.tcs.com/' },
  ],
};

export default guide;
