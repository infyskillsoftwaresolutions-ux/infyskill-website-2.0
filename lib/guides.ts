// Guides: career roadmaps, exam patterns, certification roadmaps and topic guides.
// Each guide is one file in content/guides/. Add the file, then list it in content/guides/index.ts.
// See content/guides/README.md for how to write one.

export type GuideCategory = 'roadmap' | 'exam' | 'certification' | 'topic';
export type Level = 'Beginner' | 'Intermediate' | 'Advanced';
export type Branch = 'CSE' | 'IT' | 'ECE' | 'EEE' | 'Mechanical' | 'Civil';
export type Year = 1 | 2 | 3 | 4;

/** A link under a roadmap step. Use a site path ("/code-editor") or a full URL. */
export type Resource = { label: string; href: string; kind: 'video' | 'docs' | 'practice' | 'tool' | 'quiz' };

export type Phase = {
  title: string;
  /** e.g. "Weeks 1–4" */
  when: string;
  summary: string;
  /** Each task becomes a checkbox students can tick. */
  tasks: string[];
  resources?: Resource[];
};

export type Weight = 'high' | 'medium' | 'low';

export type Section =
  | { type: 'roadmap'; id: string; title: string; phases: Phase[] }
  | {
      type: 'pattern';
      id: string;
      title: string;
      note?: string;
      columns: [string, string, string, string];
      groups: { name: string; rows: [string, string, string, string][] }[];
    }
  | { type: 'syllabus'; id: string; title: string; tabs: { name: string; topics: [string, Weight][] }[] }
  | { type: 'weights'; id: string; title: string; note?: string; items: { name: string; percent: number; topics: string; /** Shown instead of "N%", e.g. "25–30%" */ label?: string }[] }
  | { type: 'plan'; id: string; title: string; steps: [string, string][] }
  | { type: 'text'; id: string; title: string; paragraphs?: string[]; bullets?: string[] };

export type Guide = {
  slug: string;
  category: GuideCategory;
  title: string;
  /** Short name on the card picture, e.g. "TCS NQT 2026". Use \n for a line break. */
  cardTitle: string;
  /** One or two lines for cards and the page intro. */
  summary: string;
  /** Search engine description (about 150 characters). */
  description: string;
  /** Last content update, YYYY-MM-DD. */
  updated: string;
  /** For exam and certification guides: when and against what the facts were last checked. */
  verified?: { date: string; against: string };
  readMinutes: number;
  /** Shown on cards, e.g. "6 months" or "3–4 weeks". */
  duration?: string;
  level: Level;
  /** Empty array = suitable for every branch. */
  branches: Branch[];
  years: Year[];
  featured?: boolean;
  /** Extra search words (company names, short forms). */
  keywords?: string[];
  facts: [string, string][];
  before: { who: string; prerequisites: string };
  sections: Section[];
  mistakes?: string[];
  faqs: [string, string][];
  related?: string[];
  /** Matching InfySkill Academy course (title as in lib/courses.ts). */
  course?: { title: string; text: string };
  /** Show the InfyQuiz mock-test box. */
  quiz?: { title: string; text: string };
  sources?: { label: string; href: string }[];
};

export const categories: Record<GuideCategory, { label: string; plural: string; icon: string; text: string }> = {
  roadmap: { label: 'Career Roadmap', plural: 'Career Roadmaps', icon: '🗺️', text: 'Step-by-step paths to a job role' },
  exam: { label: 'Exam Pattern', plural: 'Exam Patterns', icon: '📝', text: 'TCS, Infosys, Wipro, Accenture & more' },
  certification: { label: 'Certification', plural: 'Global Certifications', icon: '🏅', text: 'AWS, Azure, Google Cloud' },
  topic: { label: 'Topic Guide', plural: 'Topic Guides', icon: '💡', text: 'DSA, SQL, Aptitude, Interviews' },
};

export const categoryOrder: GuideCategory[] = ['roadmap', 'exam', 'certification', 'topic'];

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "2026-11-28" → "28 Nov 2026" (or "Nov 2026" with short). */
export function formatDate(iso: string, short = false) {
  const [y, m, d] = iso.split('-').map(Number);
  return short ? `${MONTHS[m - 1]} ${y}` : `${d} ${MONTHS[m - 1]} ${y}`;
}

/** The small data the guides list needs (keeps the full guide text out of the browser bundle). */
export type GuideCard = Pick<
  Guide,
  'slug' | 'category' | 'title' | 'cardTitle' | 'summary' | 'readMinutes' | 'duration' | 'level' | 'branches' | 'years' | 'keywords' | 'updated' | 'verified'
>;

export function toCard(g: Guide): GuideCard {
  const { slug, category, title, cardTitle, summary, readMinutes, duration, level, branches, years, keywords, updated, verified } = g;
  return { slug, category, title, cardTitle, summary, readMinutes, duration, level, branches, years, keywords, updated, verified };
}

/** Roadmap task id used for saved progress: "<phase>-<task>". */
export const taskId = (phase: number, task: number) => `${phase}-${task}`;
