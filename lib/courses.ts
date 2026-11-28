// The 15 live online courses launched every month.
// TODO: confirm one-line descriptions and per-course duration with the team.

export type Course = { title: string; text: string; icon: string };
export type CourseTrack = { id: string; title: string; courses: Course[] };

export const courseTracks: CourseTrack[] = [
  {
    id: 'ai-data',
    title: 'AI & Data',
    courses: [
      { title: 'Artificial Intelligence', icon: 'AI', text: 'Core AI concepts, problem solving and building intelligent applications with Python.' },
      { title: 'AI (Generative & Agentic)', icon: 'GA', text: 'Build with large language models: prompting, AI APIs, RAG and AI agents.' },
      { title: 'Data Analysis', icon: 'DA', text: 'Excel, SQL, Python and dashboards to turn data into decisions.' },
      { title: 'Data Science', icon: 'DS', text: 'Statistics, data wrangling, visualisation and machine-learning models end to end.' },
      { title: 'Machine Learning', icon: 'ML', text: 'Supervised and unsupervised learning, model evaluation and real datasets.' },
    ],
  },
  {
    id: 'software',
    title: 'Software, Web & Cloud',
    courses: [
      { title: 'Android App Development', icon: 'AD', text: 'Design and build Android apps, from layout to publishing.' },
      { title: 'AWS', icon: 'AW', text: 'Core AWS services, deployment and cloud architecture basics.' },
      { title: 'Cloud Computing', icon: 'CC', text: 'Cloud models, virtualisation, storage and deploying applications.' },
      { title: 'Cyber Security & Ethical Hacking', icon: 'CS', text: 'Security fundamentals, tools, vulnerabilities and ethical hacking practice.' },
      { title: 'DevOps', icon: 'DO', text: 'Linux, Git, CI/CD, Docker and automation.' },
      { title: 'DSA with Python', icon: 'DSA', text: 'Data structures, algorithms and coding-interview problem solving.' },
      { title: 'Front End Web Development', icon: 'FE', text: 'HTML, CSS, JavaScript and React for modern, responsive websites.' },
      { title: 'Full Stack Web Development', icon: 'FS', text: 'Front end, back end and databases to build complete web applications.' },
      { title: 'Programming in Java', icon: 'J', text: 'Core Java, OOP and problem solving for placements.' },
      { title: 'Programming in Python', icon: 'Py', text: 'Python from basics to projects. Beginner friendly.' },
    ],
  },
];

export const allCourses = courseTracks.flatMap(t => t.courses);
