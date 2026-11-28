// Portfolio data model and the generator that turns it into a single, self-contained website file.

export type PortfolioProject = { name: string; description: string; tech: string; github: string; live: string };

export type Portfolio = {
  name: string;
  role: string;
  about: string;
  location: string;
  email: string;
  phone: string;
  linkedin: string;
  github: string;
  resumeLink: string;
  skills: string;
  education: string;
  experience: string;
  projects: PortfolioProject[];
};

export type ThemeId = 'light' | 'dark' | 'blue';

export const themes: { id: ThemeId; label: string }[] = [
  { id: 'light', label: 'Light' },
  { id: 'dark', label: 'Dark' },
  { id: 'blue', label: 'Blue' },
];

export const emptyPortfolio: Portfolio = {
  name: '',
  role: '',
  about: '',
  location: '',
  email: '',
  phone: '',
  linkedin: '',
  github: '',
  resumeLink: '',
  skills: '',
  education: '',
  experience: '',
  projects: [{ name: '', description: '', tech: '', github: '', live: '' }],
};

export const samplePortfolio: Portfolio = {
  name: 'Your Name',
  role: 'Aspiring Full Stack Developer',
  about:
    'I am a final-year Computer Science student who loves building useful web apps. I enjoy turning ideas into working products and I am looking for my first developer role.',
  location: 'Visakhapatnam, India',
  email: 'yourname@email.com',
  phone: '',
  linkedin: 'https://linkedin.com/in/yourname',
  github: 'https://github.com/yourname',
  resumeLink: '',
  skills: 'HTML, CSS, JavaScript, React, Node.js, MongoDB, Python, SQL, Git',
  education: 'B.Tech, Computer Science and Engineering — Your College (2022 – 2026)',
  experience: 'Support Engineer Intern — InfySkill Software Solutions (2025)',
  projects: [
    {
      name: 'Campus Event Portal',
      description: 'A website where students discover and register for college events, with email confirmations.',
      tech: 'React, Node.js, MongoDB',
      github: 'https://github.com/yourname/event-portal',
      live: '',
    },
    {
      name: 'Student Performance Dashboard',
      description: 'Charts that show class-wise marks and help faculty spot weak subjects early.',
      tech: 'Python, Pandas, Matplotlib',
      github: '',
      live: '',
    },
  ],
};

const esc = (s: string) => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/** Only allow http(s) and mailto links in the generated site. */
function safeUrl(url: string) {
  const u = url.trim();
  if (!u) return '';
  if (/^(https?:|mailto:)/i.test(u)) return u;
  if (/^[\w.-]+\.[a-z]{2,}(\/.*)?$/i.test(u)) return `https://${u}`;
  return '';
}

const split = (text: string, by: RegExp) =>
  text
    .split(by)
    .map(s => s.trim())
    .filter(Boolean);

const palettes: Record<ThemeId, { bg: string; card: string; text: string; muted: string; accent: string; line: string; heroBg: string }> = {
  light: { bg: '#ffffff', card: '#f6f8fc', text: '#0f172a', muted: '#5b6478', accent: '#4f6bff', line: '#e8ebf2', heroBg: 'linear-gradient(135deg,#eef1ff,#ffffff)' },
  dark: { bg: '#0b1020', card: '#141b30', text: '#eef1f8', muted: '#a3abc0', accent: '#7c93ff', line: '#232c46', heroBg: 'linear-gradient(135deg,#141b30,#0b1020)' },
  blue: { bg: '#f5f7ff', card: '#ffffff', text: '#0f172a', muted: '#4b5468', accent: '#2f46d6', line: '#dfe5ff', heroBg: 'linear-gradient(135deg,#2f46d6,#4f6bff)' },
};

/** Build a complete, standalone HTML page (no external files needed). */
export function buildPortfolioHtml(p: Portfolio, theme: ThemeId) {
  const c = palettes[theme];
  const heroText = theme === 'blue' ? '#ffffff' : c.text;
  const heroMuted = theme === 'blue' ? 'rgba(255,255,255,.85)' : c.muted;
  const name = esc(p.name || 'Your Name');
  const skills = split(p.skills, /[,\n]/);
  const education = split(p.education, /\n/);
  const experience = split(p.experience, /\n/);
  const projects = p.projects.filter(x => x.name.trim());
  const links = [
    ['Email', p.email ? `mailto:${p.email.trim()}` : ''],
    ['LinkedIn', safeUrl(p.linkedin)],
    ['GitHub', safeUrl(p.github)],
    ['Resume', safeUrl(p.resumeLink)],
  ].filter(([, href]) => href);

  const btn = (label: string, href: string, primary = false) =>
    `<a class="btn${primary ? ' primary' : ''}" href="${esc(href)}" target="_blank" rel="noopener">${esc(label)}</a>`;

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${name}${p.role ? ` — ${esc(p.role)}` : ''}</title>
<meta name="description" content="${esc(p.about.slice(0, 150))}">
<style>
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;background:${c.bg};color:${c.text};line-height:1.6}
a{color:inherit}
.wrap{max-width:980px;margin:0 auto;padding:0 24px}
nav{display:flex;justify-content:space-between;align-items:center;padding:20px 0}
nav b{font-size:18px}
nav .links a{margin-left:18px;text-decoration:none;color:${heroMuted};font-weight:600;font-size:15px}
.hero{background:${c.heroBg};color:${heroText};padding-bottom:72px}
.hero h1{font-size:clamp(36px,6vw,58px);line-height:1.08;letter-spacing:-.03em;margin-top:48px}
.hero .role{font-size:20px;font-weight:700;color:${theme === 'blue' ? '#fff' : c.accent};margin-top:10px}
.hero p.about{max-width:620px;font-size:18px;color:${heroMuted};margin-top:18px}
.hero .meta{color:${heroMuted};margin-top:10px;font-size:15px}
.btns{display:flex;flex-wrap:wrap;gap:10px;margin-top:28px}
.btn{display:inline-block;padding:12px 20px;border-radius:999px;font-weight:700;text-decoration:none;border:1.5px solid ${theme === 'blue' ? 'rgba(255,255,255,.6)' : c.line};font-size:15px}
.btn.primary{background:${theme === 'blue' ? '#fff' : c.accent};color:${theme === 'blue' ? c.accent : '#fff'};border-color:transparent}
section{padding:64px 0;border-top:1px solid ${c.line}}
h2{font-size:28px;letter-spacing:-.02em;margin-bottom:22px}
.chips{display:flex;flex-wrap:wrap;gap:10px}
.chips span{background:${c.card};border:1px solid ${c.line};padding:8px 14px;border-radius:10px;font-weight:600;font-size:15px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:18px}
.card{background:${c.card};border:1px solid ${c.line};border-radius:18px;padding:24px}
.card h3{font-size:19px;margin-bottom:6px}
.card p{color:${c.muted};font-size:15px}
.card .tech{margin-top:12px;font-size:13px;font-weight:700;color:${c.accent}}
.card .act{margin-top:14px;display:flex;gap:14px}
.card .act a{font-weight:700;font-size:14px;color:${c.accent}}
ul.list{list-style:none;display:grid;gap:12px}
ul.list li{background:${c.card};border:1px solid ${c.line};border-radius:14px;padding:16px 18px}
footer{padding:40px 0;text-align:center;color:${c.muted};font-size:14px;border-top:1px solid ${c.line}}
@media(max-width:600px){nav .links{display:none}}
</style>
</head>
<body>
<header class="hero"><div class="wrap">
<nav><b>${name}</b><div class="links">${projects.length ? '<a href="#projects">Projects</a>' : ''}${skills.length ? '<a href="#skills">Skills</a>' : ''}<a href="#contact">Contact</a></div></nav>
<h1>Hi, I&#39;m ${name}.</h1>
${p.role ? `<div class="role">${esc(p.role)}</div>` : ''}
${p.about ? `<p class="about">${esc(p.about)}</p>` : ''}
${p.location ? `<div class="meta">📍 ${esc(p.location)}</div>` : ''}
<div class="btns">${links.map(([l, h], i) => btn(l, h, i === 0)).join('')}</div>
</div></header>
${skills.length ? `<section id="skills"><div class="wrap"><h2>Skills</h2><div class="chips">${skills.map(s => `<span>${esc(s)}</span>`).join('')}</div></div></section>` : ''}
${projects.length ? `<section id="projects"><div class="wrap"><h2>Projects</h2><div class="grid">${projects
    .map(pr => {
      const gh = safeUrl(pr.github);
      const live = safeUrl(pr.live);
      return `<div class="card"><h3>${esc(pr.name)}</h3>${pr.description ? `<p>${esc(pr.description)}</p>` : ''}${pr.tech ? `<div class="tech">${esc(pr.tech)}</div>` : ''}${gh || live ? `<div class="act">${gh ? `<a href="${esc(gh)}" target="_blank" rel="noopener">Code ↗</a>` : ''}${live ? `<a href="${esc(live)}" target="_blank" rel="noopener">Live ↗</a>` : ''}</div>` : ''}</div>`;
    })
    .join('')}</div></div></section>` : ''}
${experience.length ? `<section><div class="wrap"><h2>Experience</h2><ul class="list">${experience.map(e => `<li>${esc(e)}</li>`).join('')}</ul></div></section>` : ''}
${education.length ? `<section><div class="wrap"><h2>Education</h2><ul class="list">${education.map(e => `<li>${esc(e)}</li>`).join('')}</ul></div></section>` : ''}
<section id="contact"><div class="wrap"><h2>Let&#39;s connect</h2><p style="color:${c.muted}">${p.email ? `Email me at <a href="mailto:${esc(p.email.trim())}" style="color:${c.accent};font-weight:700">${esc(p.email.trim())}</a>` : 'Reach out on the links above.'}${p.phone ? ` · ${esc(p.phone)}` : ''}</p><div class="btns">${links.map(([l, h]) => btn(l, h)).join('')}</div></div></section>
<footer>© ${new Date().getFullYear()} ${name} · Built with the InfySkill Portfolio Builder</footer>
</body>
</html>`;
}
