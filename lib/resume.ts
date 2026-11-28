// Resume data model shared by the form and the templates.

export type Education = { degree: string; school: string; year: string; score: string };
export type Project = { name: string; tech: string; link: string; points: string };
export type Experience = { role: string; company: string; duration: string; points: string };

export type Resume = {
  name: string;
  title: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  github: string;
  website: string;
  summary: string;
  skills: string;
  education: Education[];
  experience: Experience[];
  projects: Project[];
  certifications: string;
  achievements: string;
};

export type TemplateId = 'classic' | 'modern' | 'compact';

export const templates: { id: TemplateId; label: string; note: string }[] = [
  { id: 'classic', label: 'Classic', note: 'Simple and easy for hiring software to read' },
  { id: 'modern', label: 'Modern', note: 'Clean layout with a blue accent' },
  { id: 'compact', label: 'Compact', note: 'Fits more on one page for freshers' },
];

export const emptyResume: Resume = {
  name: '',
  title: '',
  email: '',
  phone: '',
  location: '',
  linkedin: '',
  github: '',
  website: '',
  summary: '',
  skills: '',
  education: [{ degree: '', school: '', year: '', score: '' }],
  experience: [],
  projects: [{ name: '', tech: '', link: '', points: '' }],
  certifications: '',
  achievements: '',
};

export const sampleResume: Resume = {
  name: 'Your Name',
  title: 'Final-year B.Tech (CSE) student',
  email: 'yourname@email.com',
  phone: '+91 98765 43210',
  location: 'Visakhapatnam, Andhra Pradesh',
  linkedin: 'linkedin.com/in/yourname',
  github: 'github.com/yourname',
  website: '',
  summary:
    'Computer Science student with hands-on experience in Python and full stack web development. Built and deployed three projects and completed an internship as a support engineer. Looking for a software developer role.',
  skills: 'Python, Java, SQL, HTML, CSS, JavaScript, React, Node.js, Git, Problem solving, Communication',
  education: [
    { degree: 'B.Tech, Computer Science and Engineering', school: 'Your College Name', year: '2022 – 2026', score: 'CGPA 8.2' },
    { degree: 'Intermediate (MPC)', school: 'Your Junior College', year: '2020 – 2022', score: '92%' },
  ],
  experience: [
    {
      role: 'Support Engineer Intern',
      company: 'InfySkill Software Solutions',
      duration: 'Jun 2025 – Aug 2025',
      points: 'Resolved user issues on a live client web application\nWrote SQL queries to investigate and fix data problems\nDocumented fixes and shared weekly updates with the team',
    },
  ],
  projects: [
    {
      name: 'Campus Event Portal',
      tech: 'React, Node.js, MongoDB',
      link: 'github.com/yourname/event-portal',
      points: 'Built a portal for students to register for college events\nAdded login, event search and email confirmations',
    },
    {
      name: 'Student Performance Dashboard',
      tech: 'Python, Pandas, Matplotlib',
      link: '',
      points: 'Analysed marks of 500+ students to find weak subjects\nCreated charts that faculty used in review meetings',
    },
  ],
  certifications: 'Full Stack Web Development — InfySkill EduTech\nPython Programming — InfySkill EduTech',
  achievements: 'Winner, college-level coding contest 2025\nOrganised a 2-day web development workshop for juniors',
};

export const lines = (text: string) =>
  text
    .split('\n')
    .map(l => l.replace(/^[-•*]\s*/, '').trim())
    .filter(Boolean);

export const list = (text: string) =>
  text
    .split(/[,\n]/)
    .map(s => s.trim())
    .filter(Boolean);
