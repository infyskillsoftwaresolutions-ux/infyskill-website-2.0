import type { Guide } from '@/lib/guides';

const guide: Guide = {
  slug: 'dsa-from-scratch',
  category: 'topic',
  title: 'DSA from Scratch: A 90-Day Plan for Placements',
  cardTitle: 'DSA from\nScratch',
  summary: 'Learn data structures and algorithms in the right order, with a daily problem habit that clears coding rounds.',
  description: 'A 90-day DSA plan for students: arrays, strings, recursion, linked lists, trees, graphs and dynamic programming, with practice targets for placement coding rounds.',
  updated: '2026-11-30',
  readMinutes: 13,
  duration: '90 days',
  level: 'Beginner',
  branches: [],
  years: [2, 3, 4],
  featured: true,
  keywords: ['data structures', 'algorithms', 'leetcode', 'coding round', 'python', 'java', 'c++'],
  facts: [
    ['Duration', '90 days'],
    ['Level', 'Beginner'],
    ['Daily time', '1.5–2 hours'],
    ['Target', '~150 problems'],
    ['Language', 'Python, Java or C++'],
  ],
  before: {
    who: 'Students preparing for placement coding rounds who find DSA confusing or keep restarting.',
    prerequisites: 'Basics of one language: variables, loops, functions and arrays.',
  },
  sections: [
    {
      type: 'roadmap',
      id: 'roadmap',
      title: 'The 90-day plan',
      phases: [
        {
          title: 'Foundations',
          when: 'Days 1–15',
          summary: 'Time and space complexity and the patterns behind most easy problems.',
          tasks: [
            'Big-O: time and space complexity',
            'Arrays: traversal, prefix sums, two pointers',
            'Strings: frequency counting, palindromes, anagrams',
            'Solve 30 easy problems',
          ],
          resources: [
            { label: 'Practise in InfySkill Code Editor', href: '/code-editor', kind: 'tool' },
            { label: 'LeetCode problem set', href: 'https://leetcode.com/problemset/', kind: 'practice' },
          ],
        },
        {
          title: 'Core techniques',
          when: 'Days 16–35',
          summary: 'Hashing, sorting, searching and recursion, used in almost every interview.',
          tasks: [
            'Hash maps and sets',
            'Sorting algorithms and when to use each',
            'Binary search (including on answers)',
            'Recursion and backtracking basics',
            'Sliding window',
          ],
          resources: [{ label: 'GeeksforGeeks DSA tutorial', href: 'https://www.geeksforgeeks.org/dsa/dsa-tutorial-learn-data-structures-and-algorithms/', kind: 'docs' }],
        },
        {
          title: 'Linear data structures',
          when: 'Days 36–50',
          summary: 'Build and use linked lists, stacks and queues.',
          tasks: ['Linked lists: reverse, detect cycle, merge', 'Stacks: valid brackets, next greater element', 'Queues and deques', 'Solve 25 medium problems'],
        },
        {
          title: 'Trees & graphs',
          when: 'Days 51–70',
          summary: 'Non-linear structures that product companies love to ask about.',
          tasks: ['Binary trees: traversals, height, diameter', 'Binary search trees', 'Heaps and priority queues', 'Graphs: BFS, DFS, connected components', 'Shortest path basics (Dijkstra)'],
        },
        {
          title: 'Dynamic programming & mock rounds',
          when: 'Days 71–90',
          summary: 'Learn DP patterns, then practise under time pressure like the real test.',
          tasks: ['DP: memoisation vs tabulation', 'Classic patterns: knapsack, LIS, grid paths', 'Timed contests every weekend', 'Revise all problems you got wrong'],
          resources: [{ label: 'TCS NQT exam pattern', href: '/guides/tcs-nqt-exam-pattern', kind: 'docs' }],
        },
      ],
    },
  ],
  mistakes: [
    'Switching languages midway. Pick one and stay with it.',
    'Reading solutions within five minutes. Struggle for 20–30 minutes first.',
    'Solving random problems. Follow topics in order so patterns build up.',
    'Never revising. Re-solve old problems every week.',
  ],
  faqs: [
    ['Which language is best for DSA?', 'Any of Python, Java or C++. Choose the one you already know. C++ and Java are common for competitive programming; Python is quickest to write.'],
    ['How many problems should I solve?', 'Around 150 well-understood problems across all topics is enough for most service and mid-size product company rounds.'],
    ['Is DSA needed for service companies like TCS or Infosys?', 'Yes, at a basic level. Their coding sections test arrays, strings, loops and simple algorithms.'],
  ],
  related: ['tcs-nqt-exam-pattern', 'java-developer-roadmap', 'full-stack-developer-roadmap'],
  course: { title: 'DSA with Python', text: 'Learn data structures, algorithms and interview problem solving live, with doubt sessions and mentor calls.' },
  quiz: { title: 'Test your coding basics', text: 'Quick quizzes on programming and DSA concepts on InfyQuiz.' },
};

export default guide;
