import type { Guide } from '@/lib/guides';

const guide: Guide = {
  slug: 'interview-preparation-guide',
  category: 'topic',
  title: 'Campus Interview Preparation: Technical and HR Rounds',
  cardTitle: 'Interview\nPreparation',
  summary: 'How fresher interviews work, what is asked in technical and HR rounds, model answers to common questions and a 2-week plan.',
  description: 'Campus interview preparation for freshers: technical round topics, HR questions with model answers, project explanation, and a 2-week preparation plan.',
  updated: '2026-11-30',
  readMinutes: 13,
  duration: '2 weeks',
  level: 'Beginner',
  branches: [],
  years: [3, 4],
  keywords: ['interview', 'hr interview', 'technical interview', 'tell me about yourself', 'campus placement', 'fresher', 'resume'],
  facts: [
    ['Duration', '2 weeks'],
    ['Rounds', 'Technical + HR'],
    ['Daily time', '1.5–2 hours'],
    ['Best for', 'Final year'],
    ['Practise', 'Mock interviews'],
  ],
  before: {
    who: 'Students who have cleared, or are about to take, a company’s online test and want to convert the interview.',
    prerequisites: 'An up-to-date resume, and one or two projects you can explain clearly.',
  },
  sections: [
    {
      type: 'text',
      id: 'rounds',
      title: 'How fresher interviews work',
      paragraphs: ['Most service and mid-size companies follow the same pattern after the online test:'],
      bullets: [
        'Technical interview (20–40 minutes): your programming language, OOP, DBMS, basic DSA, and your projects.',
        'Managerial round (some companies): problem solving, teamwork situations, willingness to relocate or learn new technologies.',
        'HR interview (10–20 minutes): communication, attitude, career goals and documents. Often combined with the technical round.',
      ],
    },
    {
      type: 'syllabus',
      id: 'technical',
      title: 'Technical round topics',
      tabs: [
        {
          name: 'Programming',
          topics: [
            ['OOP: class, object, inheritance, polymorphism', 'high'],
            ['Your main language basics (Java / Python / C++)', 'high'],
            ['Write a simple program live (reverse, palindrome, prime)', 'high'],
            ['Exception handling', 'medium'],
          ],
        },
        {
          name: 'DBMS & SQL',
          topics: [
            ['Keys, normalisation, joins', 'high'],
            ['Write a query (second highest salary)', 'high'],
            ['DELETE vs TRUNCATE vs DROP', 'medium'],
            ['Transactions & ACID', 'low'],
          ],
        },
        {
          name: 'CS basics',
          topics: [
            ['Arrays, strings, linked list, stack, queue', 'high'],
            ['Sorting and searching', 'medium'],
            ['OS: process vs thread, deadlock', 'medium'],
            ['Networks: OSI layers, HTTP vs HTTPS', 'low'],
          ],
        },
        {
          name: 'Projects',
          topics: [
            ['Explain your project in 2 minutes', 'high'],
            ['Your exact role and the technologies used', 'high'],
            ['A problem you faced and how you solved it', 'high'],
            ['What you would improve next', 'medium'],
          ],
        },
      ],
    },
    {
      type: 'text',
      id: 'hr',
      title: 'Common HR questions and how to answer',
      bullets: [
        '“Tell me about yourself”: name and degree, two skills with proof (project, internship, certificate), and why this role. Keep it under 90 seconds; don’t repeat your resume line by line.',
        '“What are your strengths and weaknesses?”: one real strength with an example; one genuine weakness and what you are doing to improve it.',
        '“Why should we hire you?”: connect your skills and attitude to what the role needs.',
        '“Are you willing to relocate or work in shifts?”: answer honestly; companies check this.',
        '“Where do you see yourself in five years?”: growing in this field and taking on more responsibility, not leaving for higher studies next year.',
        '“Do you have any questions for us?”: always ask one, such as the training process or the technologies used in the team.',
      ],
    },
    {
      type: 'roadmap',
      id: 'roadmap',
      title: 'The 2-week plan',
      phases: [
        {
          title: 'Resume & projects',
          when: 'Days 1–3',
          summary: 'Interviews start from your resume, so make every line defensible.',
          tasks: ['Update your resume to one page', 'Write a 2-minute explanation of each project', 'Remove any skill you cannot answer questions on'],
          resources: [{ label: 'InfySkill Resume Builder', href: '/resume-builder', kind: 'tool' }],
        },
        {
          title: 'Technical revision',
          when: 'Days 4–9',
          summary: 'Revise the core subjects interviewers ask freshers.',
          tasks: ['OOP concepts with real-life examples', '20 basic programs you can write on paper', 'DBMS and 10 SQL queries', 'Data structures basics'],
          resources: [
            { label: 'SQL from scratch guide', href: '/guides/sql-from-scratch', kind: 'docs' },
            { label: 'DSA from scratch guide', href: '/guides/dsa-from-scratch', kind: 'docs' },
          ],
        },
        {
          title: 'HR & mock interviews',
          when: 'Days 10–14',
          summary: 'Practise speaking, not just reading.',
          tasks: ['Record your “tell me about yourself” and watch it', 'Prepare answers to the HR questions above', 'Two mock interviews with a friend or mentor', 'Arrange documents, a formal outfit and a quiet room for online interviews'],
        },
      ],
    },
  ],
  mistakes: [
    'Listing skills on your resume that you cannot answer questions on.',
    'Memorising a long “tell me about yourself” speech. Keep it short and natural.',
    'Saying “I don’t know” and stopping. Explain how you would find the answer.',
    'Speaking badly about your college, a previous company or teammates.',
    'Joining an online interview late or from a noisy place.',
  ],
  faqs: [
    ['How should I answer when I don’t know something?', 'Say so honestly, then share what you do know or how you would approach it. Interviewers value honesty and thinking aloud.'],
    ['Is English fluency required?', 'Clear communication matters more than perfect English. Speak slowly, use simple sentences and practise aloud daily.'],
    ['How do I explain a group project?', 'Focus on your own part: what you built, the technology you used, a problem you solved and the result.'],
  ],
  related: ['quantitative-aptitude-guide', 'sql-from-scratch', 'tcs-nqt-exam-pattern'],
  course: { title: 'Programming in Java', text: 'Strengthen the core programming and OOP concepts asked in technical rounds, live with a trainer.' },
};

export default guide;
