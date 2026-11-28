// Portfolio data model and the generator that turns it into one self-contained website file.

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

export type ThemeId = 'light' | 'dark' | 'bold';

export const themes: { id: ThemeId; label: string; note: string }[] = [
  { id: 'light', label: 'Light', note: 'Clean and bright' },
  { id: 'dark', label: 'Dark', note: 'Modern developer look' },
  { id: 'bold', label: 'Bold', note: 'Colourful header that stands out' },
];

export const portfolioAccents = [
  { label: 'InfySkill blue', value: '#4f6bff' },
  { label: 'Purple', value: '#7c3aed' },
  { label: 'Teal', value: '#0d9488' },
  { label: 'Orange', value: '#ea580c' },
  { label: 'Pink', value: '#db2777' },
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
    'I am a final-year Computer Science student who loves building useful web apps. I enjoy turning ideas into working products, and I am looking for my first developer role.',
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
      live: 'https://event-portal.example.com',
    },
    {
      name: 'Student Performance Dashboard',
      description: 'Charts that show class-wise marks and help faculty spot weak subjects early.',
      tech: 'Python, Pandas, Matplotlib',
      github: 'https://github.com/yourname/marks-dashboard',
      live: '',
    },
    {
      name: 'Weather Now',
      description: 'A simple weather app that shows the forecast for any city using a public API.',
      tech: 'JavaScript, REST API',
      github: '',
      live: '',
    },
  ],
};

const esc = (s: string) => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/** Only allow http(s) links in the generated site; add https:// to bare domains. */
function safeUrl(url: string) {
  const u = url.trim();
  if (!u) return '';
  if (/^https?:\/\//i.test(u)) return u;
  if (/^[\w.-]+\.[a-z]{2,}(\/.*)?$/i.test(u)) return `https://${u}`;
  return '';
}

const split = (text: string, by: RegExp) =>
  text
    .split(by)
    .map(s => s.trim())
    .filter(Boolean);

const initials = (name: string) =>
  (name || 'Your Name')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(w => w[0]?.toUpperCase())
    .join('');

/** How complete the portfolio is (0–100), which steps are done and what to add next. */
export function scorePortfolio(p: Portfolio): { value: number; done: string[]; tip: string } {
  const done: string[] = [];
  const tips: string[] = [];
  let value = 0;
  if (p.name && p.role && p.about.trim().length >= 40) { done.push('about'); value += 25; } else tips.push('Add your name, what you do and a short introduction.');
  if (p.email && (p.linkedin || p.github)) { done.push('links'); value += 15; } else tips.push('Add your email and LinkedIn or GitHub link.');
  if (split(p.skills, /[,\n]/).length >= 5) { done.push('skills'); value += 15; } else tips.push('Add at least 5 skills.');
  const projects = p.projects.filter(x => x.name && x.description);
  if (projects.length) { done.push('projects'); value += projects.length >= 2 ? 30 : 20; } else tips.push('Add a project with a short description.');
  if (projects.some(x => x.github || x.live)) value += 5; else if (projects.length) tips.push('Add a GitHub or live link to a project.');
  if (p.education.trim() || p.experience.trim()) { done.push('background'); value += 10; } else tips.push('Add your education or an internship.');
  value = Math.min(100, value);
  return { value, done, tip: value >= 90 ? 'Looks great! Download it and put it online.' : tips[0] ?? '' };
}

/** Build a complete, standalone HTML page (no external files). */
export function buildPortfolioHtml(p: Portfolio, theme: ThemeId, accent = '#4f6bff') {
  const dark = theme === 'dark';
  const bold = theme === 'bold';
  const c = {
    bg: dark ? '#0b1020' : '#ffffff',
    soft: dark ? '#121a30' : '#f6f8fc',
    card: dark ? '#141c33' : '#ffffff',
    text: dark ? '#eef1f8' : '#0f172a',
    muted: dark ? '#a3abc0' : '#5b6478',
    line: dark ? '#222b45' : '#e6e9f1',
  };
  const heroText = bold ? '#ffffff' : c.text;
  const heroMuted = bold ? 'rgba(255,255,255,.86)' : c.muted;
  const heroBg = bold
    ? `linear-gradient(135deg, ${accent}, color-mix(in srgb, ${accent} 60%, #000))`
    : dark
      ? `radial-gradient(900px 400px at 85% -10%, color-mix(in srgb, ${accent} 35%, transparent), transparent), ${c.bg}`
      : `radial-gradient(900px 420px at 85% -10%, color-mix(in srgb, ${accent} 16%, #fff), #fff 70%)`;

  const name = esc(p.name || 'Your Name');
  const skills = split(p.skills, /[,\n]/);
  const education = split(p.education, /\n/);
  const experience = split(p.experience, /\n/);
  const projects = p.projects.filter(x => x.name.trim());
  const email = p.email.trim();
  const links = [
    ['LinkedIn', safeUrl(p.linkedin)],
    ['GitHub', safeUrl(p.github)],
    ['Resume', safeUrl(p.resumeLink)],
  ].filter(([, href]) => href);

  const btn = (label: string, href: string, primary = false, external = true) =>
    `<a class="btn${primary ? ' primary' : ''}" href="${esc(href)}"${external ? ' target="_blank" rel="noopener"' : ''}>${esc(label)}</a>`;

  const nav = [
    skills.length && '<a href="#skills">Skills</a>',
    projects.length && '<a href="#projects">Projects</a>',
    (experience.length || education.length) && '<a href="#background">Background</a>',
    '<a href="#contact">Contact</a>',
  ]
    .filter(Boolean)
    .join('');

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${name}${p.role ? ` — ${esc(p.role)}` : ''}</title>
<meta name="description" content="${esc((p.about || p.role).slice(0, 155))}">
<style>
*{box-sizing:border-box;margin:0;padding:0}
html{scroll-behavior:smooth}
body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;background:${c.bg};color:${c.text};line-height:1.6;-webkit-font-smoothing:antialiased}
a{color:inherit}
.wrap{max-width:1040px;margin:0 auto;padding:0 24px}
header.hero{background:${heroBg};color:${heroText}}
nav{display:flex;justify-content:space-between;align-items:center;padding:22px 0}
.logo{display:flex;align-items:center;gap:10px;font-weight:800;font-size:17px;text-decoration:none}
.logo i{font-style:normal;width:36px;height:36px;border-radius:10px;display:grid;place-items:center;background:${bold ? 'rgba(255,255,255,.18)' : accent};color:#fff;font-size:14px}
nav .links a{margin-left:22px;text-decoration:none;color:${heroMuted};font-weight:600;font-size:15px}
nav .links a:hover{color:${heroText}}
.intro{display:grid;grid-template-columns:1.4fr .8fr;gap:40px;align-items:center;padding:56px 0 88px}
.tag{display:inline-flex;align-items:center;gap:8px;font-size:13px;font-weight:700;padding:6px 12px;border-radius:99px;background:${bold ? 'rgba(255,255,255,.16)' : `color-mix(in srgb, ${accent} 12%, transparent)`};color:${bold ? '#fff' : accent}}
.tag::before{content:'';width:7px;height:7px;border-radius:50%;background:#22c55e}
h1{font-size:clamp(38px,6vw,64px);line-height:1.04;letter-spacing:-.035em;margin:18px 0 0}
h1 span{color:${bold ? '#fff' : accent}}
.role{font-size:20px;font-weight:700;margin-top:12px;color:${heroMuted}}
.about{max-width:600px;font-size:17.5px;color:${heroMuted};margin-top:16px}
.meta{margin-top:14px;font-size:15px;color:${heroMuted}}
.btns{display:flex;flex-wrap:wrap;gap:10px;margin-top:28px}
.btn{display:inline-block;padding:13px 22px;border-radius:999px;font-weight:700;text-decoration:none;font-size:15px;border:1.5px solid ${c.line};transition:transform .15s}
.hero .btn{border-color:${bold ? 'rgba(255,255,255,.45)' : c.line}}
.btn:hover{transform:translateY(-2px)}
.btn.primary{background:${bold ? '#fff' : accent};color:${bold ? accent : '#fff'};border-color:transparent;box-shadow:0 10px 24px ${bold ? 'rgba(0,0,0,.18)' : `color-mix(in srgb, ${accent} 35%, transparent)`}}
.avatar{justify-self:center;width:min(260px,70vw);aspect-ratio:1;border-radius:36% 64% 54% 46% / 42% 38% 62% 58%;background:${bold ? 'rgba(255,255,255,.16)' : `linear-gradient(135deg, ${accent}, color-mix(in srgb, ${accent} 55%, #fff))`};display:grid;place-items:center;font-size:clamp(56px,9vw,88px);font-weight:800;color:#fff;box-shadow:0 30px 60px ${bold ? 'rgba(0,0,0,.2)' : `color-mix(in srgb, ${accent} 30%, transparent)`}}
section{padding:80px 0}
section.alt{background:${c.soft}}
.label{font-size:13px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:${accent}}
h2{font-size:clamp(28px,3.4vw,38px);letter-spacing:-.025em;line-height:1.15;margin:8px 0 28px}
.chips{display:flex;flex-wrap:wrap;gap:10px}
.chips span{background:${c.card};border:1px solid ${c.line};padding:10px 16px;border-radius:12px;font-weight:600;font-size:15px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));gap:20px}
.card{background:${c.card};border:1px solid ${c.line};border-radius:20px;padding:26px;display:flex;flex-direction:column;transition:transform .2s,box-shadow .2s}
.card:hover{transform:translateY(-4px);box-shadow:0 18px 40px rgba(15,23,42,${dark ? '.4' : '.1'})}
.card .num{width:42px;height:42px;border-radius:12px;display:grid;place-items:center;font-weight:800;background:color-mix(in srgb, ${accent} 14%, transparent);color:${accent};margin-bottom:16px}
.card h3{font-size:19px;letter-spacing:-.01em}
.card p{color:${c.muted};font-size:15px;margin-top:8px}
.card .tech{display:flex;flex-wrap:wrap;gap:6px;margin-top:14px}
.card .tech span{font-size:12.5px;font-weight:700;padding:4px 10px;border-radius:99px;background:color-mix(in srgb, ${accent} 12%, transparent);color:${accent}}
.card .act{margin-top:auto;padding-top:18px;display:flex;gap:16px}
.card .act a{font-weight:700;font-size:14px;color:${accent};text-decoration:none}
.two{display:grid;grid-template-columns:1fr 1fr;gap:24px}
.list{list-style:none;display:grid;gap:12px}
.list li{background:${c.card};border:1px solid ${c.line};border-radius:16px;padding:16px 18px;font-weight:600}
.list li::before{content:'';display:inline-block;width:8px;height:8px;border-radius:50%;background:${accent};margin-right:10px;vertical-align:middle}
.contact{text-align:center}
.contact p{color:${c.muted};font-size:17px;max-width:520px;margin:0 auto}
.contact .btns{justify-content:center}
.contact .mail{display:inline-block;margin-top:20px;font-size:clamp(20px,3vw,28px);font-weight:800;color:${accent};text-decoration:none;word-break:break-all}
footer{padding:28px 0;text-align:center;color:${c.muted};font-size:14px;border-top:1px solid ${c.line}}
@media(max-width:760px){nav .links{display:none}.intro{grid-template-columns:1fr;padding:32px 0 64px;text-align:left}.avatar{order:-1;justify-self:start;width:120px;font-size:44px}.two{grid-template-columns:1fr}section{padding:60px 0}}
</style>
</head>
<body>
<header class="hero"><div class="wrap">
<nav><a class="logo" href="#"><i>${initials(p.name)}</i>${name}</a><div class="links">${nav}</div></nav>
<div class="intro">
<div>
<span class="tag">Open to opportunities</span>
<h1>Hi, I&#39;m <span>${name}</span>.</h1>
${p.role ? `<div class="role">${esc(p.role)}</div>` : ''}
${p.about ? `<p class="about">${esc(p.about)}</p>` : ''}
${p.location ? `<div class="meta">📍 ${esc(p.location)}</div>` : ''}
<div class="btns">${projects.length ? btn('See my work', '#projects', true, false) : ''}${email ? btn('Email me', `mailto:${email}`, !projects.length, false) : ''}${links.map(([l, h]) => btn(l, h)).join('')}</div>
</div>
<div class="avatar" aria-hidden="true">${initials(p.name)}</div>
</div>
</div></header>
${skills.length ? `<section id="skills"><div class="wrap"><div class="label">Skills</div><h2>What I work with</h2><div class="chips">${skills.map(s => `<span>${esc(s)}</span>`).join('')}</div></div></section>` : ''}
${projects.length ? `<section id="projects" class="alt"><div class="wrap"><div class="label">Projects</div><h2>Things I have built</h2><div class="grid">${projects
    .map((pr, i) => {
      const gh = safeUrl(pr.github);
      const live = safeUrl(pr.live);
      const tech = split(pr.tech, /,/);
      return `<div class="card"><div class="num">${String(i + 1).padStart(2, '0')}</div><h3>${esc(pr.name)}</h3>${pr.description ? `<p>${esc(pr.description)}</p>` : ''}${tech.length ? `<div class="tech">${tech.map(t => `<span>${esc(t)}</span>`).join('')}</div>` : ''}${gh || live ? `<div class="act">${live ? `<a href="${esc(live)}" target="_blank" rel="noopener">Live demo ↗</a>` : ''}${gh ? `<a href="${esc(gh)}" target="_blank" rel="noopener">Source code ↗</a>` : ''}</div>` : ''}</div>`;
    })
    .join('')}</div></div></section>` : ''}
${experience.length || education.length ? `<section id="background"><div class="wrap"><div class="label">Background</div><h2>Experience &amp; education</h2><div class="two">${experience.length ? `<div><h3 style="margin-bottom:14px">Experience</h3><ul class="list">${experience.map(e => `<li>${esc(e)}</li>`).join('')}</ul></div>` : ''}${education.length ? `<div><h3 style="margin-bottom:14px">Education</h3><ul class="list">${education.map(e => `<li>${esc(e)}</li>`).join('')}</ul></div>` : ''}</div></div></section>` : ''}
<section id="contact" class="alt"><div class="wrap contact"><div class="label">Contact</div><h2>Let&#39;s work together</h2><p>I am open to internships and full-time roles. Feel free to reach out.</p>${email ? `<a class="mail" href="mailto:${esc(email)}">${esc(email)}</a>` : ''}${p.phone ? `<p style="margin-top:8px">${esc(p.phone)}</p>` : ''}<div class="btns">${links.map(([l, h]) => btn(l, h)).join('')}</div></div></section>
<footer>© ${new Date().getFullYear()} ${name} · Made with the <a href="https://infyskill.in/portfolio-builder" target="_blank" rel="noopener" style="color:inherit">InfySkill Portfolio Builder</a></footer>
</body>
</html>`;
}
