import type { Guide } from '@/lib/guides';

// Accenture does not publish its assessment pattern. The stage order (cognitive + technical,
// coding, communication, interview) is consistent across recent reports; counts and timings vary.
const guide: Guide = {
  slug: 'accenture-exam-pattern',
  category: 'exam',
  title: 'Accenture 2026: Assessment Pattern for Freshers (Cognitive, Coding, Communication)',
  cardTitle: 'Accenture\n2026',
  summary: 'Every online stage of Accenture’s fresher hiring, from cognitive and technical MCQs to coding and the spoken-English test, with a 4-week plan.',
  description: 'Accenture 2026 fresher assessment pattern: cognitive and technical assessment, pseudocode, coding round, communication assessment, interview and a prep plan.',
  updated: '2026-11-30',
  verified: { date: '2026-11-30', against: 'most recent drive reports (Accenture does not publish the assessment pattern)' },
  readMinutes: 11,
  duration: '4 weeks prep',
  level: 'Beginner',
  branches: [],
  years: [3, 4],
  keywords: ['accenture', 'associate software engineer', 'ase', 'cognitive', 'pseudocode', 'communication assessment', 'placement'],
  facts: [
    ['Online stages', '3'],
    ['Coding', '2 problems'],
    ['Negative marking', 'None reported'],
    ['Mode', 'Online, proctored'],
    ['Fresher role', 'Associate Software Engineer'],
  ],
  before: {
    who: 'Final-year students and recent graduates applying to Accenture for Associate Software Engineer and similar fresher roles.',
    prerequisites: 'Basic maths and English, one programming language, and familiarity with MS Office, networking and cloud basics.',
  },
  sections: [
    {
      type: 'pattern',
      id: 'pattern',
      title: 'Assessment pattern',
      note: 'Accenture does not publish question counts or timings. *Figures are from recent test-takers; some drives use a game-based cognitive test instead. The online stages are usually taken in one sitting.',
      columns: ['Section', 'Questions*', 'Time*', 'Difficulty'],
      groups: [
        {
          name: 'Stage 1 · Cognitive & technical assessment',
          rows: [
            ['Cognitive: English, critical & abstract reasoning', '~50', '50 min', 'Medium'],
            ['Technical: pseudocode, MS Office, networking, cloud', '~40', '40 min', 'Medium'],
          ],
        },
        {
          name: 'Stage 2 · Coding assessment',
          rows: [['Coding', '2 problems', '45 min', 'Medium'] ],
        },
        {
          name: 'Stage 3 · Communication assessment',
          rows: [['Spoken English (AI-scored)', '~25 tasks', '~25 min', 'Easy']],
        },
      ],
    },
    {
      type: 'syllabus',
      id: 'syllabus',
      title: 'Syllabus by section',
      tabs: [
        {
          name: 'Cognitive',
          topics: [
            ['Reading comprehension & grammar', 'high'],
            ['Critical reasoning & problem solving', 'high'],
            ['Abstract reasoning: patterns & sequences', 'high'],
            ['Vocabulary & sentence completion', 'medium'],
          ],
        },
        {
          name: 'Technical',
          topics: [
            ['Pseudocode output tracing', 'high'],
            ['MS Office: Excel, Word, PowerPoint', 'medium'],
            ['Networking & security basics', 'medium'],
            ['Cloud computing basics', 'medium'],
            ['Common applications & OS basics', 'low'],
          ],
        },
        {
          name: 'Coding',
          topics: [
            ['Arrays & strings', 'high'],
            ['Loops, conditions & number logic', 'high'],
            ['Function-based problems (complete the function)', 'high'],
            ['Sorting & searching', 'medium'],
            ['Matrices & basic recursion', 'low'],
          ],
        },
        {
          name: 'Communication',
          topics: [
            ['Reading sentences aloud', 'high'],
            ['Listen and repeat', 'high'],
            ['Answering short questions', 'medium'],
            ['Story retelling & passage summary', 'medium'],
          ],
        },
      ],
    },
    {
      type: 'text',
      id: 'communication',
      title: 'Clearing the communication test',
      paragraphs: [
        'The communication assessment is scored automatically from your recorded voice, so clarity matters more than accent.',
      ],
      bullets: [
        'Use a quiet room and a headset with a microphone. Test it before you start.',
        'Speak at a steady pace and finish each sentence clearly. Do not rush.',
        'Practise by reading an English news article aloud for 10 minutes a day.',
      ],
    },
    {
      type: 'plan',
      id: 'plan',
      title: '4-week preparation plan',
      steps: [
        ['Week 1', 'Cognitive: reading, grammar and abstract-reasoning patterns daily.'],
        ['Week 2', 'Technical: pseudocode tracing, MS Office, networking and cloud basics.'],
        ['Week 3', 'Two coding problems a day in “complete the function” format.'],
        ['Week 4', 'Full timed mocks + 10 minutes of speaking practice every day.'],
      ],
    },
    {
      type: 'text',
      id: 'eligibility',
      title: 'Eligibility (check every drive)',
      paragraphs: ['Accenture lists eligibility with each opening on its careers site. Recent fresher drives have asked for:'],
      bullets: [
        'B.E/B.Tech, M.E/M.Tech, MCA or M.Sc in the batch being hired.',
        'Minimum marks in 10th, 12th/diploma and graduation as stated in the opening.',
        'No active backlogs at the time of the assessment.',
      ],
    },
  ],
  mistakes: [
    'Ignoring the technical MCQs on MS Office and networking. They are easy marks if you revise the basics.',
    'Not practising “complete the function” coding. Accenture problems usually give a function signature to fill in.',
    'Taking the communication test in a noisy room or without testing the microphone.',
    'Treating the online stages separately. They often run back to back, so practise a full sitting.',
  ],
  faqs: [
    ['Is there negative marking in the Accenture assessment?', 'Recent test-takers report no negative marking, so attempt every question.'],
    ['Do I have to clear every round?', 'Reports say the cognitive, coding and communication stages are eliminatory, so prepare evenly for all of them.'],
    ['Which languages are allowed in coding?', 'Commonly reported options include C, C++, Java, Python and .NET.'],
    ['What comes after the online stages?', 'Shortlisted candidates have a technical and HR interview, often combined into one conversation.'],
  ],
  related: ['infosys-exam-pattern', 'wipro-elite-nth-exam-pattern', 'tcs-nqt-exam-pattern'],
  course: { title: 'Programming in Java', text: 'Build the coding and problem-solving base for Accenture’s coding round, live with a trainer.' },
  quiz: { title: 'Take a free placement mock test', text: 'Timed aptitude and reasoning practice with an instant score on InfyQuiz.' },
  sources: [{ label: 'Accenture India Careers', href: 'https://www.accenture.com/in-en/careers' }],
};

export default guide;
