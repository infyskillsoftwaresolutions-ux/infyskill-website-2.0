// Web mode (HTML, CSS, JS) for the Online Code Editor: builds the live preview from the project's
// files, prepares uploaded images, and holds the web starter projects. Everything runs in the
// student's browser; the preview is a sandboxed frame with no access to this website.

import type { ProjectFile, StarterProject } from './projects';

const extOf = (name: string) => name.slice(name.lastIndexOf('.')).toLowerCase();
const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Images and other uploaded files are stored as data: URLs. */
export const isDataFile = (f: ProjectFile) => f.code.startsWith('data:');
export const RASTER_IMAGE = /\.(png|jpe?g|gif|webp)$/i;
export const isImageName = (name: string) => /\.(png|jpe?g|gif|webp|svg)$/i.test(name);

const MIME: Record<string, string> = { '.svg': 'image/svg+xml', '.json': 'application/json', '.csv': 'text/csv', '.txt': 'text/plain' };

function dataUrlOf(f: ProjectFile): string {
  if (isDataFile(f)) return f.code;
  return `data:${MIME[extOf(f.name)] || 'text/plain'};charset=utf-8,${encodeURIComponent(f.code)}`;
}

export function dataUrlToBytes(dataUrl: string): Uint8Array {
  const comma = dataUrl.indexOf(',');
  const meta = dataUrl.slice(0, comma);
  const body = dataUrl.slice(comma + 1);
  if (meta.endsWith(';base64')) {
    const bin = atob(body);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  return new TextEncoder().encode(decodeURIComponent(body));
}

/** Script added to the top of the page: sends console output, errors and link clicks to the editor. */
function bridge(pages: string[]) {
  return `<script>(function(){
var P=${JSON.stringify(pages)};
function fmt(v){if(typeof v==='string')return v;if(v instanceof Error)return v.name+': '+v.message;try{var s=JSON.stringify(v);return s===undefined?String(v):s}catch(e){return String(v)}}
function send(level,args){try{parent.postMessage({infyPreview:1,level:level,text:Array.prototype.map.call(args,fmt).join(' ')},'*')}catch(e){}}
['log','info','warn','error','debug'].forEach(function(k){var o=console[k];console[k]=function(){send(k==='debug'?'log':k,arguments);return o&&o.apply(console,arguments)}});
function where(e){var m=/([\\w.-]+\\.(?:js|html)):(\\d+):\\d+/.exec((e.error&&e.error.stack)||'');if(m)return ' ('+m[1]+' line '+m[2]+')';return e.lineno?' (line '+e.lineno+')':''}
addEventListener('error',function(e){var t=e.target;if(t&&t!==window&&t.getAttribute){send('error',['Could not load '+(t.getAttribute('src')||t.getAttribute('href')||'a file')]);return}send('error',[String(e.message||'Error').replace(/^Uncaught /,'')+where(e)])},true);
addEventListener('unhandledrejection',function(e){send('error',['Unhandled promise rejection: '+fmt(e.reason)])});
document.addEventListener('click',function(e){var a=e.target&&e.target.closest&&e.target.closest('a[href]');if(!a)return;var h=a.getAttribute('href')||'';var page=h.replace(/^\\.\\//,'').split('#')[0];
if(page&&P.indexOf(page)>-1){e.preventDefault();parent.postMessage({infyPreview:1,nav:page},'*')}
else if(/^https?:/i.test(h)){e.preventDefault();window.open(h,'_blank','noopener')}});
})();</script>`;
}

/** The full page for the preview: CSS, JS, images and data files are placed inside the HTML. */
export function buildPreview(files: ProjectFile[], page: string): string {
  const byName = new Map(files.map(f => [f.name, f]));
  const pages = files.filter(f => /\.html$/i.test(f.name)).map(f => f.name);
  const assets = files.filter(f => !/\.(html|css|js)$/i.test(f.name));

  // "photo.jpg", url(photo.jpg), src=photo.jpg and fetch("data.json") -> the file's contents.
  const inlineAssets = (text: string) =>
    assets.reduce(
      (t, a) => t.replace(new RegExp(`(["'(=]\\s*)(?:\\./)?${escapeRe(a.name)}(?=\\s*["')\\s>])`, 'g'), (_m, lead: string) => lead + dataUrlOf(a)),
      text,
    );

  const source = byName.get(page);
  if (!source) {
    return `<!doctype html><body style="font:16px system-ui;padding:24px;color:#444">There is no page called <b>${page.replace(/</g, '&lt;')}</b>. Add it in Files.</body>`;
  }

  let html = inlineAssets(source.code);
  html = html.replace(/<link\b[^>]*>/gi, tag => {
    const href = /\bhref\s*=\s*["']?([^"'\s>]+)/i.exec(tag)?.[1]?.replace(/^\.\//, '');
    const css = href ? byName.get(href) : undefined;
    if (!css || !/\.css$/i.test(css.name) || !/stylesheet/i.test(tag)) return tag;
    return `<style data-file="${css.name}">\n${inlineAssets(css.code).replace(/<\/style/gi, '<\\/style')}\n</style>`;
  });
  html = html.replace(/<script\b([^>]*?)\bsrc\s*=\s*["']?([^"'\s>]+)["']?([^>]*)>\s*<\/script>/gi, (tag, before: string, src: string, after: string) => {
    const js = byName.get(src.replace(/^\.\//, ''));
    if (!js || !/\.js$/i.test(js.name)) return tag;
    const code = inlineAssets(js.code).replace(/<\/script/gi, '<\\/script');
    // No line break before the code, so error line numbers match the file.
    return `<script${before}${after}>${code}\n//# sourceURL=${js.name}\n</script>`;
  });

  const inject = bridge(pages);
  return /<head[^>]*>/i.test(html) ? html.replace(/<head[^>]*>/i, m => m + inject) : inject + html;
}

/** A page that shows the preview full size in a new tab (still sandboxed). */
export function standalonePage(html: string, title: string): string {
  const srcdoc = html.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
  const safeTitle = title.replace(/[<&]/g, '');
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${safeTitle}</title><style>html,body{margin:0;height:100%}iframe{border:0;width:100%;height:100%;display:block}</style></head><body><iframe title="${safeTitle}" sandbox="allow-scripts allow-modals allow-forms allow-popups allow-popups-to-escape-sandbox" srcdoc="${srcdoc}"></iframe></body></html>`;
}

/* ------------------------------ Image upload ------------------------------ */

export const MAX_IMAGE_CHARS = 1_500_000; // about 1.1 MB per image after compression
export const MAX_IMAGES_CHARS = 3_500_000; // all images together (they are saved in this browser)

/** A safe, unique file name for an uploaded image. */
export function cleanImageName(raw: string, ext: string, taken: string[]): string {
  const dot = raw.lastIndexOf('.');
  const base =
    (dot > 0 ? raw.slice(0, dot) : raw)
      .replace(/[^A-Za-z0-9_-]+/g, '-')
      .replace(/^[^A-Za-z_]+/, '')
      .replace(/-+$/, '')
      .slice(0, 40) || 'image';
  let name = base + ext;
  for (let i = 2; taken.some(t => t.toLowerCase() === name.toLowerCase()); i++) name = `${base}-${i}${ext}`;
  return name;
}

const readAsDataUrl = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(r.error);
    r.readAsDataURL(file);
  });

const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('This file is not an image we can read.'));
    img.src = src;
  });

const EXT_FOR: Record<string, string> = { 'image/png': '.png', 'image/jpeg': '.jpg', 'image/gif': '.gif', 'image/webp': '.webp', 'image/svg+xml': '.svg' };

/** Read an uploaded picture; large photos are resized (longest side 1600px) and compressed. */
export async function prepareImage(file: File): Promise<{ dataUrl: string; ext: string }> {
  const ext = EXT_FOR[file.type];
  if (!ext) throw new Error('Please choose a PNG, JPG, GIF, WebP or SVG image.');
  const raw = await readAsDataUrl(file);
  if (ext === '.svg' || ext === '.gif' || file.size <= 300_000) return { dataUrl: raw, ext: extOf(file.name) === '.jpeg' ? '.jpeg' : ext };

  const img = await loadImage(raw);
  const scale = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(img.naturalWidth * scale);
  canvas.height = Math.round(img.naturalHeight * scale);
  canvas.getContext('2d')?.drawImage(img, 0, 0, canvas.width, canvas.height);
  const out = canvas.toDataURL(ext === '.jpg' ? 'image/jpeg' : 'image/webp', 0.85);
  if (out.length >= raw.length) return { dataUrl: raw, ext };
  const outType = out.slice(5, out.indexOf(';'));
  return { dataUrl: out, ext: EXT_FOR[outType] || ext };
}

/* ---------------------------- Starter projects ---------------------------- */

const f = (name: string, code: string): ProjectFile => ({ name, code });

export const webDefaultFiles: ProjectFile[] = [
  f('index.html', `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>My first page</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <main class="card">
    <h1>Hello, I'm learning web development!</h1>
    <p>Edit <b>index.html</b>, <b>style.css</b> and <b>script.js</b>. The preview updates as you type.</p>
    <button id="btn">Click me</button>
    <p id="count">You clicked 0 times.</p>
  </main>
  <script src="script.js"></script>
</body>
</html>
`),
  f('style.css', `body {
  font-family: system-ui, sans-serif;
  background: #eef1ff;
  display: grid;
  place-items: center;
  min-height: 100vh;
  margin: 0;
}

.card {
  background: white;
  padding: 32px;
  border-radius: 16px;
  max-width: 420px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08);
}

button {
  background: #4f6bff;
  color: white;
  border: 0;
  border-radius: 10px;
  padding: 10px 18px;
  font-size: 16px;
  cursor: pointer;
}
`),
  f('script.js', `const btn = document.querySelector("#btn");
const count = document.querySelector("#count");
let clicks = 0;

btn.addEventListener("click", () => {
  clicks++;
  count.textContent = \`You clicked \${clicks} times.\`;
  console.log("Clicked", clicks);
});
`),
];

const page = (title: string, body: string, extraHead = '') => `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
  <link rel="stylesheet" href="style.css">${extraHead}
</head>
<body>
${body}
  <script src="script.js"></script>
</body>
</html>
`;

export const webProjects: StarterProject[] = [
  {
    name: 'To-Do App',
    about: 'DOM & events',
    main: 'index.html',
    files: [
      f('index.html', page('My Tasks', `  <main class="app">
    <h1>My Tasks</h1>
    <p class="hint">Click a task to mark it done. Tasks are saved while the page is open.</p>
    <form id="form">
      <input id="task" placeholder="Add a task, e.g. Revise SQL joins" autocomplete="off">
      <button>Add</button>
    </form>
    <ul id="list"></ul>
    <p id="left"></p>
  </main>`)),
      f('style.css', `body { font-family: system-ui, sans-serif; background: #f4f6fb; margin: 0; padding: 32px 16px; }
.app { max-width: 460px; margin: auto; background: #fff; border-radius: 16px; padding: 24px; box-shadow: 0 10px 30px rgba(0,0,0,.06); }
h1 { margin: 0; }
.hint { color: #6b7387; margin: 6px 0 16px; }
form { display: flex; gap: 8px; }
input { flex: 1; padding: 10px 12px; border: 1.5px solid #d6dbe7; border-radius: 10px; font-size: 15px; }
button { background: #4f6bff; color: #fff; border: 0; border-radius: 10px; padding: 0 16px; font-weight: 700; cursor: pointer; }
ul { list-style: none; padding: 0; display: grid; gap: 8px; }
li { display: flex; justify-content: space-between; align-items: center; border: 1px solid #e3e7f0; border-radius: 10px; padding: 10px 12px; cursor: pointer; }
li.done span { color: #9aa3b5; text-decoration: line-through; }
li .del { background: none; color: #ef4444; padding: 0 4px; font-size: 18px; }
#left { color: #6b7387; font-size: 14px; }
`),
      f('script.js', `const form = document.querySelector("#form");
const input = document.querySelector("#task");
const list = document.querySelector("#list");
const left = document.querySelector("#left");

let tasks = [
  { text: "Finish DSA sheet", done: true },
  { text: "Update resume", done: false },
];

function render() {
  list.innerHTML = "";
  tasks.forEach((task, i) => {
    const li = document.createElement("li");
    li.className = task.done ? "done" : "";
    li.innerHTML = \`<span>\${task.text}</span><button class="del" title="Delete">×</button>\`;
    li.querySelector("span").onclick = () => { task.done = !task.done; render(); };
    li.querySelector(".del").onclick = () => { tasks.splice(i, 1); render(); };
    list.append(li);
  });
  const pending = tasks.filter(t => !t.done).length;
  left.textContent = \`\${pending} task\${pending === 1 ? "" : "s"} left\`;
}

form.addEventListener("submit", e => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  tasks.push({ text, done: false });
  console.log("Added:", text);
  input.value = "";
  render();
});

render();
`),
    ],
  },
  {
    name: 'Calculator',
    about: 'grid layout & logic',
    main: 'index.html',
    files: [
      f('index.html', page('Calculator', `  <div class="calc">
    <div id="screen">0</div>
    <div class="keys">
      <button data-k="C" class="fn">C</button><button data-k="DEL" class="fn">⌫</button><button data-k="%" class="fn">%</button><button data-k="/" class="op">÷</button>
      <button data-k="7">7</button><button data-k="8">8</button><button data-k="9">9</button><button data-k="*" class="op">×</button>
      <button data-k="4">4</button><button data-k="5">5</button><button data-k="6">6</button><button data-k="-" class="op">−</button>
      <button data-k="1">1</button><button data-k="2">2</button><button data-k="3">3</button><button data-k="+" class="op">+</button>
      <button data-k="0" class="zero">0</button><button data-k=".">.</button><button data-k="=" class="op eq">=</button>
    </div>
  </div>`)),
      f('style.css', `body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #1d2433; font-family: system-ui, sans-serif; }
.calc { width: 300px; background: #262f42; border-radius: 22px; padding: 18px; box-shadow: 0 20px 50px rgba(0,0,0,.4); }
#screen { color: #fff; font-size: 40px; text-align: right; padding: 18px 8px; overflow-x: auto; white-space: nowrap; }
.keys { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; }
button { height: 58px; border: 0; border-radius: 14px; font-size: 20px; background: #323c53; color: #fff; cursor: pointer; }
button:active { transform: scale(.96); }
.fn { background: #4a5570; }
.op { background: #4f6bff; }
.eq { background: #22c55e; }
.zero { grid-column: span 2; }
`),
      f('script.js', `const screen = document.querySelector("#screen");
let expr = "";

function show(value) {
  screen.textContent = value || "0";
}

function calculate(text) {
  // Only numbers and + - * / % . are allowed, so this is safe to evaluate.
  if (!/^[0-9+\\-*/%.]+$/.test(text)) return "Error";
  const result = Function(\`"use strict"; return (\${text})\`)();
  return Number.isFinite(result) ? String(+result.toFixed(10)) : "Error";
}

document.querySelector(".keys").addEventListener("click", e => {
  const key = e.target.dataset.k;
  if (!key) return;
  if (key === "C") expr = "";
  else if (key === "DEL") expr = expr.slice(0, -1);
  else if (key === "=") {
    try { expr = calculate(expr); } catch { expr = "Error"; }
    console.log("Result:", expr);
  } else expr = (expr === "Error" ? "" : expr) + key;
  show(expr);
});
`),
    ],
  },
  {
    name: 'Portfolio Page',
    about: 'responsive layout & images',
    main: 'index.html',
    files: [
      f('index.html', page('Asha Reddy – Portfolio', `  <header class="hero">
    <img src="avatar.svg" alt="Asha Reddy" class="avatar">
    <div>
      <h1>Hi, I'm Asha Reddy</h1>
      <p>Final-year CSE student who loves building web apps. Open to internships.</p>
      <a class="btn" href="#projects">See my projects</a>
    </div>
  </header>

  <section>
    <h2>Skills</h2>
    <ul class="chips">
      <li>HTML</li><li>CSS</li><li>JavaScript</li><li>React</li><li>Python</li><li>SQL</li>
    </ul>
  </section>

  <section id="projects">
    <h2>Projects</h2>
    <div class="grid">
      <article><h3>Attendance Tracker</h3><p>Marks attendance with a QR code and exports reports.</p></article>
      <article><h3>Expense Splitter</h3><p>Splits trip expenses and shows who owes whom.</p></article>
      <article><h3>Weather Card</h3><p>Shows live weather for any city using a free API.</p></article>
    </div>
  </section>

  <footer>Made with HTML &amp; CSS · <span id="year"></span></footer>`)),
      f('style.css', `* { box-sizing: border-box; }
body { margin: 0; font-family: system-ui, sans-serif; color: #1d2433; line-height: 1.6; }
section, .hero, footer { max-width: 900px; margin: auto; padding: 32px 20px; }
.hero { display: flex; gap: 28px; align-items: center; padding-top: 56px; }
.avatar { width: 140px; height: 140px; border-radius: 50%; object-fit: cover; flex: none; }
h1 { font-size: 36px; margin: 0 0 8px; }
.btn { display: inline-block; margin-top: 12px; background: #4f6bff; color: #fff; padding: 10px 18px; border-radius: 10px; text-decoration: none; font-weight: 700; }
.chips { list-style: none; padding: 0; display: flex; flex-wrap: wrap; gap: 8px; }
.chips li { background: #eef1ff; color: #3d57e8; padding: 6px 14px; border-radius: 99px; font-weight: 600; }
.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; }
article { border: 1px solid #e3e7f0; border-radius: 14px; padding: 18px; }
article h3 { margin: 0 0 6px; }
footer { color: #6b7387; font-size: 14px; }
@media (max-width: 600px) {
  .hero { flex-direction: column; text-align: center; }
}
`),
      f('script.js', `document.querySelector("#year").textContent = new Date().getFullYear();
console.log("Tip: upload your own photo in Files, then change avatar.svg to its name in index.html");
`),
      f('avatar.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <rect width="120" height="120" fill="#4f6bff"/>
  <circle cx="60" cy="46" r="22" fill="#fff"/>
  <path d="M20 110c4-24 20-36 40-36s36 12 40 36" fill="#fff"/>
</svg>
`),
    ],
  },
  {
    name: 'Quiz App',
    about: 'arrays & state',
    main: 'index.html',
    files: [
      f('index.html', page('Quick Quiz', `  <main class="quiz">
    <p id="progress"></p>
    <h2 id="question"></h2>
    <div id="options"></div>
    <button id="next" disabled>Next</button>
  </main>
  <script src="questions.js"></script>`)),
      f('style.css', `body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #f4f6fb; font-family: system-ui, sans-serif; }
.quiz { width: min(480px, 92vw); background: #fff; border-radius: 18px; padding: 26px; box-shadow: 0 10px 30px rgba(0,0,0,.07); }
#progress { color: #6b7387; margin: 0; font-weight: 600; }
#options { display: grid; gap: 10px; margin: 18px 0; }
.opt { text-align: left; padding: 12px 14px; border: 1.5px solid #d6dbe7; border-radius: 12px; background: #fff; font-size: 16px; cursor: pointer; }
.opt.right { border-color: #22c55e; background: #f0fdf4; }
.opt.wrong { border-color: #ef4444; background: #fef2f2; }
#next { background: #4f6bff; color: #fff; border: 0; border-radius: 10px; padding: 10px 20px; font-size: 16px; cursor: pointer; }
#next:disabled { opacity: .4; cursor: default; }
`),
      f('questions.js', `// Add your own questions here. "answer" is the position of the right option (0 = first).
const QUESTIONS = [
  { q: "Which tag makes the biggest heading?", options: ["<h6>", "<h1>", "<head>", "<header>"], answer: 1 },
  { q: "Which CSS property changes text colour?", options: ["font-color", "text-color", "color", "background"], answer: 2 },
  { q: "What does DOM stand for?", options: ["Document Object Model", "Data Object Model", "Digital Order Map", "Document Order Method"], answer: 0 },
  { q: "Which keyword declares a constant in JavaScript?", options: ["var", "let", "const", "static"], answer: 2 },
];
`),
      f('script.js', `let index = 0;
let score = 0;

const progress = document.querySelector("#progress");
const question = document.querySelector("#question");
const options = document.querySelector("#options");
const next = document.querySelector("#next");

function show() {
  const item = QUESTIONS[index];
  progress.textContent = \`Question \${index + 1} of \${QUESTIONS.length}\`;
  question.textContent = item.q;
  options.innerHTML = "";
  next.disabled = true;
  item.options.forEach((text, i) => {
    const btn = document.createElement("button");
    btn.className = "opt";
    btn.textContent = text;
    btn.onclick = () => choose(i, btn);
    options.append(btn);
  });
}

function choose(i, btn) {
  const item = QUESTIONS[index];
  [...options.children].forEach(b => (b.disabled = true));
  options.children[item.answer].classList.add("right");
  if (i === item.answer) score++;
  else btn.classList.add("wrong");
  next.disabled = false;
}

next.onclick = () => {
  index++;
  if (index < QUESTIONS.length) return show();
  progress.textContent = "Finished!";
  question.textContent = \`You scored \${score} out of \${QUESTIONS.length}\`;
  options.innerHTML = "";
  next.style.display = "none";
  console.log("Final score:", score);
};

show();
`),
    ],
  },
  {
    name: 'Landing Page (2 pages)',
    about: 'navigation between pages',
    main: 'index.html',
    files: [
      f('index.html', page('CodeCamp – Learn to code', `  <nav><b>CodeCamp</b><span><a href="index.html">Home</a><a href="about.html">About</a></span></nav>
  <header class="hero">
    <h1>Learn to code in 12 weeks</h1>
    <p>Live classes, real projects and placement support.</p>
    <a class="btn" href="about.html">Learn more →</a>
  </header>
  <section class="features">
    <div><h3>🎯 Projects</h3><p>Build 6 portfolio projects.</p></div>
    <div><h3>👩‍🏫 Mentors</h3><p>Weekly doubt sessions.</p></div>
    <div><h3>💼 Placements</h3><p>Mock interviews and referrals.</p></div>
  </section>`)),
      f('about.html', page('About CodeCamp', `  <nav><b>CodeCamp</b><span><a href="index.html">Home</a><a href="about.html">About</a></span></nav>
  <section class="about">
    <h1>About us</h1>
    <p>CodeCamp is a demo landing page. Click the links above: each one opens another HTML file from this project.</p>
    <a class="btn" href="index.html">← Back home</a>
  </section>`)),
      f('style.css', `body { margin: 0; font-family: system-ui, sans-serif; color: #1d2433; }
nav { display: flex; justify-content: space-between; padding: 16px 24px; border-bottom: 1px solid #e3e7f0; }
nav a { margin-left: 16px; color: #4f6bff; text-decoration: none; font-weight: 600; }
.hero { text-align: center; padding: 72px 20px; background: linear-gradient(135deg, #eef1ff, #f0fdf4); }
.hero h1 { font-size: 40px; margin: 0; }
.btn { display: inline-block; margin-top: 18px; background: #4f6bff; color: #fff; padding: 12px 20px; border-radius: 12px; text-decoration: none; font-weight: 700; }
.features { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; max-width: 900px; margin: 32px auto; padding: 0 20px; }
.features div { border: 1px solid #e3e7f0; border-radius: 14px; padding: 18px; }
.about { max-width: 640px; margin: 48px auto; padding: 0 20px; }
`),
      f('script.js', `// Highlight the link for the page you are on.
document.querySelectorAll("nav a").forEach(a => {
  if (document.title.includes(a.textContent)) a.style.textDecoration = "underline";
});
console.log("Page loaded:", document.title);
`),
    ],
  },
  {
    name: 'Weather Card',
    about: 'fetch API & JSON',
    main: 'index.html',
    files: [
      f('index.html', page('Weather', `  <main class="card">
    <select id="city">
      <option value="17.69,83.22">Visakhapatnam</option>
      <option value="17.39,78.49">Hyderabad</option>
      <option value="13.08,80.27">Chennai</option>
      <option value="12.97,77.59">Bengaluru</option>
    </select>
    <p id="temp">--°C</p>
    <p id="desc">Loading…</p>
    <p id="wind"></p>
  </main>`)),
      f('style.css', `body { margin: 0; min-height: 100vh; display: grid; place-items: center; font-family: system-ui, sans-serif; background: linear-gradient(160deg, #4f6bff, #22c1c3); }
.card { background: rgba(255,255,255,.92); border-radius: 20px; padding: 28px 36px; text-align: center; min-width: 260px; }
select { font-size: 16px; padding: 8px 10px; border-radius: 10px; border: 1px solid #d6dbe7; }
#temp { font-size: 56px; font-weight: 800; margin: 16px 0 0; }
#desc { font-size: 18px; margin: 4px 0; }
#wind { color: #6b7387; }
`),
      f('script.js', `// Free weather API, no key needed: https://open-meteo.com
const CODES = { 0: "Clear sky ☀️", 1: "Mainly clear 🌤️", 2: "Partly cloudy ⛅", 3: "Cloudy ☁️", 45: "Fog 🌫️", 61: "Light rain 🌦️", 63: "Rain 🌧️", 80: "Showers 🌦️", 95: "Thunderstorm ⛈️" };
const city = document.querySelector("#city");

async function load() {
  const [lat, lon] = city.value.split(",");
  document.querySelector("#desc").textContent = "Loading…";
  try {
    const res = await fetch(\`https://api.open-meteo.com/v1/forecast?latitude=\${lat}&longitude=\${lon}&current_weather=true\`);
    const data = await res.json();
    const w = data.current_weather;
    document.querySelector("#temp").textContent = \`\${Math.round(w.temperature)}°C\`;
    document.querySelector("#desc").textContent = CODES[w.weathercode] || \`Weather code \${w.weathercode}\`;
    document.querySelector("#wind").textContent = \`Wind \${w.windspeed} km/h\`;
    console.log(city.selectedOptions[0].text, w);
  } catch (err) {
    document.querySelector("#desc").textContent = "Could not load the weather.";
    console.error(err);
  }
}

city.addEventListener("change", load);
load();
`),
    ],
  },
];
