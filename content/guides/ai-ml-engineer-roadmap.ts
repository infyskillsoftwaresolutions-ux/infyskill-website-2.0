import type { Guide } from '@/lib/guides';

const guide: Guide = {
  slug: 'ai-ml-engineer-roadmap',
  category: 'roadmap',
  title: 'AI/ML Engineer Roadmap 2026: Python to Deploying Models',
  cardTitle: 'AI / ML\nEngineer',
  summary: 'Python, the maths you actually need, machine learning, deep learning and generative AI, with the projects that get you hired.',
  description: 'AI/ML Engineer roadmap for students: Python, maths, data handling, machine learning, deep learning, generative AI and deployment in 8 months, with projects.',
  updated: '2026-11-30',
  readMinutes: 13,
  duration: '8 months',
  level: 'Intermediate',
  branches: [],
  years: [2, 3, 4],
  featured: false,
  keywords: ['ai', 'ml', 'machine learning', 'deep learning', 'generative ai', 'llm', 'python', 'data science', 'genai'],
  facts: [
    ['Duration', '8 months'],
    ['Level', 'Intermediate'],
    ['Daily time', '2–3 hours'],
    ['Best for', 'Any branch · 2nd–4th year'],
    ['Job roles', 'ML / AI Engineer · Data Scientist'],
  ],
  before: {
    who: 'Students who enjoy maths and programming and want to build AI applications.',
    prerequisites: 'Basic programming in any language and class 12 maths. If you are new to coding, learn Python basics first.',
  },
  sections: [
    {
      type: 'roadmap',
      id: 'roadmap',
      title: 'The roadmap',
      phases: [
        {
          title: 'Python for data',
          when: 'Months 1–2',
          summary: 'The language and libraries every AI role uses.',
          tasks: ['Python: functions, OOP, files, virtual environments', 'NumPy and pandas', 'Charts with matplotlib or seaborn', 'Git and GitHub', 'Build: analyse a public dataset and publish a notebook'],
          resources: [
            { label: 'Kaggle Learn: Python & pandas', href: 'https://www.kaggle.com/learn', kind: 'practice' },
            { label: 'Practise in InfySkill Code Editor', href: '/code-editor', kind: 'tool' },
          ],
        },
        {
          title: 'Maths you actually need',
          when: 'Month 3',
          summary: 'Enough maths to understand models, not a degree.',
          tasks: ['Statistics: mean, variance, distributions, correlation', 'Probability and Bayes’ theorem', 'Linear algebra: vectors, matrices, dot product', 'Calculus idea: gradients and gradient descent'],
        },
        {
          title: 'Machine learning',
          when: 'Months 4–5',
          summary: 'Classic algorithms and how to evaluate them honestly.',
          tasks: ['Regression and classification', 'Decision trees, random forests, gradient boosting', 'Train/test split, cross-validation, metrics', 'Feature engineering and handling imbalanced data', 'Build: a prediction model with a clear write-up'],
          resources: [{ label: 'scikit-learn user guide', href: 'https://scikit-learn.org/stable/user_guide.html', kind: 'docs' }],
        },
        {
          title: 'Deep learning',
          when: 'Month 6',
          summary: 'Neural networks for images and text.',
          tasks: ['Neural network basics and backpropagation', 'PyTorch or TensorFlow fundamentals', 'CNNs for images', 'Transformers: the idea behind modern language models'],
        },
        {
          title: 'Generative AI & deployment',
          when: 'Months 7–8',
          summary: 'Build and ship real AI applications.',
          tasks: ['Using LLM APIs and prompt design', 'Retrieval-augmented generation (RAG) with a vector database', 'AI agents and tool use', 'Serve a model with FastAPI and deploy it', 'Build: a deployed AI app (e.g. a college FAQ chatbot)'],
          resources: [{ label: 'InfySkill Portfolio Builder', href: '/portfolio-builder', kind: 'tool' }],
        },
      ],
    },
    {
      type: 'text',
      id: 'projects',
      title: 'Projects that get you hired',
      paragraphs: ['Recruiters want to see that you can take a problem from data to a working result:'],
      bullets: [
        'An end-to-end ML project: data cleaning, model, evaluation and a short report.',
        'A computer-vision or NLP project with a live demo.',
        'A generative AI app using RAG over your own documents, deployed online.',
      ],
    },
  ],
  mistakes: [
    'Skipping Python and data handling to jump into deep learning.',
    'Only copying notebooks. Explain every step in your own words.',
    'Reporting accuracy alone. Learn precision, recall and when each matters.',
    'Building projects that never leave your laptop. Deploy at least one.',
  ],
  faqs: [
    ['Do I need to be very good at maths?', 'You need statistics, probability and the basic ideas of linear algebra and gradients. You can learn them alongside the roadmap.'],
    ['AI/ML or data analyst first?', 'Data analyst roles are easier to enter. AI/ML needs stronger programming and maths but has high demand. Many people start as analysts and move to ML.'],
    ['Can non-CSE students become ML engineers?', 'Yes. ECE, EEE and Mechanical students often do well because of their maths background. Strong projects matter more than branch.'],
  ],
  related: ['data-analyst-roadmap', 'google-cloud-digital-leader-roadmap', 'dsa-from-scratch'],
  course: { title: 'AI (Generative & Agentic)', text: 'Build with large language models, RAG and AI agents live with a trainer.' },
};

export default guide;
