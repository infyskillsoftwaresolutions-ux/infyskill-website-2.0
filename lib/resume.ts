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
  { id: "modern", label: "Modern", note: "Eye-catching two-column design. ATS-readable; great for emailing and printing." },
  { id: "classic", label: "Classic", note: "Single column. Best choice for company job portals and ATS." },
  { id: "compact", label: "Compact", note: "Single column, fits more on one page. ATS-friendly." },
];

export const accents = [
  { label: "InfySkill blue", value: "#3f5bf0" },
  { label: "Navy", value: "#1e3a8a" },
  { label: "Teal", value: "#0f766e" },
  { label: "Maroon", value: "#9f1239" },
  { label: "Charcoal", value: "#1f2937" },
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

/** How complete the resume is (0–100), which steps are done, and the next thing to add. */
export function scoreResume(r: Resume): { value: number; done: string[]; tip: string } {
  const done: string[] = [];
  let value = 0;
  const tips: string[] = [];
  const personal = [r.name, r.email, r.phone].every(Boolean);
  if (personal) { done.push("personal"); value += 20; } else tips.push("Add your name, email and phone.");
  if (r.summary.trim().length >= 60) { done.push("summary"); value += 15; } else tips.push("Write a 2–3 line profile summary.");
  if (list(r.skills).length >= 5) { done.push("skills"); value += 15; } else tips.push("Add at least 5 skills.");
  if (r.education.some(e => e.degree && e.school)) { done.push("education"); value += 15; } else tips.push("Add your current degree and college.");
  if (r.experience.some(e => e.role)) { done.push("experience"); value += 10; } else tips.push("Add an internship, if you have one.");
  const projects = r.projects.filter(p => p.name && lines(p.points).length);
  if (projects.length >= 1) { done.push("projects"); value += projects.length >= 2 ? 15 : 10; } else tips.push("Add a project with 2–3 highlights.");
  if (lines(r.certifications).length || lines(r.achievements).length) { done.push("extras"); value += 10; } else tips.push("Add a certification or achievement.");
  value = Math.min(100, value);
  return { value, done, tip: value >= 90 ? "Looks strong! Download it and keep it updated." : tips[0] ?? "" };
}
