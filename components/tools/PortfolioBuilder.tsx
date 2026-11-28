'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { buildPortfolioHtml, emptyPortfolio, portfolioAccents, samplePortfolio, scorePortfolio, themes, type Portfolio, type PortfolioProject, type ThemeId } from '@/lib/portfolio';

const STORE = 'infyskill-portfolio-v1';
const RESUME_STORE = 'infyskill-resume-v1';

const steps = [
  { id: 'about', label: 'About', icon: '👋', title: 'Introduce yourself' },
  { id: 'links', label: 'Links', icon: '🔗', title: 'Contact & links' },
  { id: 'skills', label: 'Skills', icon: '⚡', title: 'Your skills' },
  { id: 'projects', label: 'Projects', icon: '🛠️', title: 'Your projects' },
  { id: 'background', label: 'Background', icon: '🎓', title: 'Experience & education' },
] as const;
type StepId = (typeof steps)[number]['id'];

function Input({ label, value, onChange, placeholder, wide = false }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; wide?: boolean }) {
  return (
    <label className={`rx-field${wide ? ' wide' : ''}`}>
      <span>{label}</span>
      <input value={value} placeholder={placeholder} onChange={e => onChange(e.target.value)} />
    </label>
  );
}

function Area({ label, value, onChange, placeholder, rows = 4, hint }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; rows?: number; hint?: string }) {
  return (
    <label className="rx-field wide">
      <span>{label}</span>
      <textarea rows={rows} value={value} placeholder={placeholder} onChange={e => onChange(e.target.value)} />
      {hint && <small>{hint}</small>}
    </label>
  );
}

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'my';

export default function PortfolioBuilder() {
  const [data, setData] = useState<Portfolio>(emptyPortfolio);
  const [theme, setTheme] = useState<ThemeId>('light');
  const [accent, setAccent] = useState(portfolioAccents[0].value);
  const [step, setStep] = useState<StepId>('about');
  const [view, setView] = useState<'edit' | 'preview'>('edit');
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [loaded, setLoaded] = useState(false);
  const [notice, setNotice] = useState('');
  // Desktop preview: render at real laptop width (1280px) and scale it down to fit the preview box.
  const stageRef = useRef<HTMLDivElement>(null);
  const [stageWidth, setStageWidth] = useState(600);
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      // Ignore 0 while the preview is hidden (phone Edit tab).
      if (entry.contentRect.width > 0) setStageWidth(entry.contentRect.width);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const DESKTOP_W = 1280;
  const STAGE_H = 640;
  const scale = Math.min(1, stageWidth / DESKTOP_W);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORE);
      if (raw) {
        const saved = JSON.parse(raw);
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setData({ ...emptyPortfolio, ...saved.data });
        if (saved.theme && themes.some(t => t.id === saved.theme)) setTheme(saved.theme);
        if (saved.accent) setAccent(saved.accent);
      }
      if (window.innerWidth < 720) setDevice('mobile');
      const params = new URLSearchParams(window.location.search);
      if (params.has('example')) setData(samplePortfolio);
      const t = params.get('theme');
      if (t && themes.some(x => x.id === t)) setTheme(t as ThemeId);
    } catch {}
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    const t = setTimeout(() => {
      try {
        localStorage.setItem(STORE, JSON.stringify({ data, theme, accent }));
      } catch {}
    }, 400);
    return () => clearTimeout(t);
  }, [data, theme, accent, loaded]);

  const isEmpty = !data.name && !data.about && !data.skills && !data.projects.some(p => p.name);
  const html = useMemo(() => buildPortfolioHtml(isEmpty ? samplePortfolio : data, theme, accent), [data, theme, accent, isEmpty]);
  const score = useMemo(() => scorePortfolio(data), [data]);
  const stepIndex = steps.findIndex(s => s.id === step);

  const set = <K extends keyof Portfolio>(key: K, value: Portfolio[K]) => setData(d => ({ ...d, [key]: value }));
  const updateProject = (i: number, patch: Partial<PortfolioProject>) => setData(d => ({ ...d, projects: d.projects.map((p, j) => (j === i ? { ...p, ...patch } : p)) }));

  function importFromResume() {
    try {
      const raw = localStorage.getItem(RESUME_STORE);
      if (!raw) {
        setNotice('No saved resume found in this browser. Build one in the Resume Builder first.');
        return;
      }
      const r = JSON.parse(raw).data;
      const link = (v: string) => (v && !/^https?:/i.test(v) ? `https://${v}` : v);
      type Edu = { degree: string; school: string; year: string };
      type Exp = { role: string; company: string; duration: string };
      type Proj = { name: string; tech: string; link: string; points: string };
      setData(d => ({
        ...d,
        name: r.name || d.name,
        role: r.title || d.role,
        about: r.summary || d.about,
        location: r.location || d.location,
        email: r.email || d.email,
        phone: r.phone || d.phone,
        linkedin: link(r.linkedin) || d.linkedin,
        github: link(r.github) || d.github,
        skills: r.skills || d.skills,
        education: (r.education || []).filter((e: Edu) => e.degree).map((e: Edu) => `${e.degree} — ${e.school}${e.year ? ` (${e.year})` : ''}`).join('\n') || d.education,
        experience: (r.experience || []).filter((e: Exp) => e.role).map((e: Exp) => `${e.role} — ${e.company}${e.duration ? ` (${e.duration})` : ''}`).join('\n') || d.experience,
        projects: (r.projects || []).some((p: Proj) => p.name)
          ? r.projects.filter((p: Proj) => p.name).map((p: Proj) => ({ name: p.name, tech: p.tech, github: link(p.link), live: '', description: (p.points || '').split('\n').filter(Boolean).join('. ') }))
          : d.projects,
      }));
      setNotice('Done! Details copied from your resume. Check each step.');
    } catch {
      setNotice('Could not read your saved resume.');
    }
  }

  function download() {
    const file = buildPortfolioHtml(isEmpty ? samplePortfolio : data, theme, accent);
    const url = URL.createObjectURL(new Blob([file], { type: 'text/html' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `${slug(data.name)}-portfolio.html`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <div className="rx" data-view={view}>
      <div className="rx-bar">
        <div className="rx-strength">
          <div className="rx-strength-top">
            <b>Portfolio completeness</b>
            <span className={score.value >= 80 ? 'good' : score.value >= 50 ? 'ok' : 'low'}>{score.value}%</span>
          </div>
          <div className="rx-meter"><i style={{ width: `${score.value}%` }} /></div>
          <small>{score.tip}</small>
        </div>
        <div className="rx-bar-actions">
          <button type="button" className="rx-ghost" onClick={importFromResume}>📄 Copy from my resume</button>
          <button type="button" className="rx-ghost" onClick={() => setData(samplePortfolio)}>Fill with example</button>
          <button type="button" className="is-btn is-btn-blue is-btn-sm" onClick={download}>⬇ Download website</button>
        </div>
      </div>
      {notice && <p className="rx-notice">{notice}</p>}

      <div className="rx-switch" role="tablist" aria-label="Edit or preview">
        <button type="button" role="tab" aria-selected={view === 'edit'} className={view === 'edit' ? 'on' : ''} onClick={() => setView('edit')}>✏️ Edit</button>
        <button type="button" role="tab" aria-selected={view === 'preview'} className={view === 'preview' ? 'on' : ''} onClick={() => setView('preview')}>👁 Preview</button>
      </div>

      <div className="rx-grid">
        <div className="rx-edit">
          <nav className="rx-steps" aria-label="Portfolio sections">
            {steps.map((s, i) => (
              <button key={s.id} type="button" className={`${s.id === step ? 'on' : ''}${score.done.includes(s.id) ? ' done' : ''}`} onClick={() => setStep(s.id)} aria-current={s.id === step ? 'step' : undefined}>
                <i aria-hidden="true">{score.done.includes(s.id) ? '✓' : i + 1}</i>
                {s.label}
              </button>
            ))}
          </nav>

          <div className="rx-card">
            <div className="rx-card-head">
              <span className="rx-icon" aria-hidden="true">{steps[stepIndex].icon}</span>
              <div>
                <small>Step {stepIndex + 1} of {steps.length}</small>
                <h2>{steps[stepIndex].title}</h2>
              </div>
            </div>

            {step === 'about' && (
              <div className="rx-fields">
                <Input wide label="Full name" value={data.name} onChange={v => set('name', v)} placeholder="e.g. Priya Sharma" />
                <Input label="What you do" value={data.role} onChange={v => set('role', v)} placeholder="e.g. Aspiring Data Analyst" />
                <Input label="City" value={data.location} onChange={v => set('location', v)} placeholder="e.g. Visakhapatnam, India" />
                <Area label="Short introduction" value={data.about} onChange={v => set('about', v)} rows={5} placeholder="I am a final-year student who loves building useful apps…" hint="2–3 friendly lines: who you are, what you enjoy and what you are looking for." />
              </div>
            )}

            {step === 'links' && (
              <div className="rx-fields">
                <Input label="Email" value={data.email} onChange={v => set('email', v)} placeholder="you@email.com" />
                <Input label="Phone (optional)" value={data.phone} onChange={v => set('phone', v)} />
                <Input wide label="LinkedIn link" value={data.linkedin} onChange={v => set('linkedin', v)} placeholder="https://linkedin.com/in/yourname" />
                <Input wide label="GitHub link" value={data.github} onChange={v => set('github', v)} placeholder="https://github.com/yourname" />
                <Input wide label="Resume link (optional)" value={data.resumeLink} onChange={v => set('resumeLink', v)} placeholder="Google Drive link to your resume PDF" />
              </div>
            )}

            {step === 'skills' && (
              <div className="rx-fields">
                <Area label="Skills (separate with commas)" value={data.skills} onChange={v => set('skills', v)} rows={4} placeholder="HTML, CSS, JavaScript, React, Python, SQL" hint="Each skill becomes a tag on your website." />
              </div>
            )}

            {step === 'projects' && (
              <div className="rx-list">
                {data.projects.map((p, i) => (
                  <div className="rx-entry" key={i}>
                    <div className="rx-entry-head"><b>{p.name || `Project ${i + 1}`}</b><button type="button" onClick={() => setData(d => ({ ...d, projects: d.projects.filter((_, j) => j !== i) }))}>Remove</button></div>
                    <div className="rx-fields">
                      <Input label="Project name" value={p.name} onChange={v => updateProject(i, { name: v })} />
                      <Input label="Technologies" value={p.tech} onChange={v => updateProject(i, { tech: v })} placeholder="React, Node.js" />
                      <Area label="What it does" value={p.description} onChange={v => updateProject(i, { description: v })} rows={2} hint="One or two lines a recruiter can understand." />
                      <Input label="GitHub link" value={p.github} onChange={v => updateProject(i, { github: v })} placeholder="https://github.com/…" />
                      <Input label="Live demo link" value={p.live} onChange={v => updateProject(i, { live: v })} placeholder="optional" />
                    </div>
                  </div>
                ))}
                <button type="button" className="rx-add" onClick={() => setData(d => ({ ...d, projects: [...d.projects, { name: '', description: '', tech: '', github: '', live: '' }] }))}>+ Add project</button>
              </div>
            )}

            {step === 'background' && (
              <div className="rx-fields">
                <Area label="Experience (one per line)" value={data.experience} onChange={v => set('experience', v)} rows={3} placeholder="Support Engineer Intern — Company (2025)" />
                <Area label="Education (one per line)" value={data.education} onChange={v => set('education', v)} rows={3} placeholder="B.Tech, CSE — College name (2022 – 2026)" />
              </div>
            )}

            <div className="rx-nav">
              <button type="button" className="rx-ghost" disabled={stepIndex === 0} onClick={() => setStep(steps[stepIndex - 1].id)}>← Back</button>
              {stepIndex < steps.length - 1 ? (
                <button type="button" className="is-btn is-btn-blue is-btn-sm" onClick={() => setStep(steps[stepIndex + 1].id)}>Next: {steps[stepIndex + 1].label} →</button>
              ) : (
                <button type="button" className="is-btn is-btn-blue is-btn-sm" onClick={download}>⬇ Download website</button>
              )}
            </div>
          </div>
        </div>

        <div className="rx-preview">
          <div className="rx-design">
            <div className="rx-templates" role="radiogroup" aria-label="Theme">
              {themes.map(t => (
                <button key={t.id} type="button" role="radio" aria-checked={theme === t.id} className={theme === t.id ? 'on' : ''} onClick={() => setTheme(t.id)} title={t.note}>
                  <span className={`pb-swatch pb-swatch-${t.id}`} aria-hidden="true" />
                  {t.label}
                </button>
              ))}
            </div>
            <div className="rx-colors" role="radiogroup" aria-label="Accent colour">
              {portfolioAccents.map(a => (
                <button key={a.value} type="button" role="radio" aria-checked={accent === a.value} aria-label={a.label} title={a.label} className={accent === a.value ? 'on' : ''} style={{ background: a.value }} onClick={() => setAccent(a.value)} />
              ))}
            </div>
          </div>

          <div className="pb-browser" data-device={device}>
            <div className="pb-chrome">
              <span className="pb-dots" aria-hidden="true"><i /><i /><i /></span>
              <span className="pb-url">{slug(data.name)}.github.io</span>
              <span className="pb-devices" role="radiogroup" aria-label="Preview size">
                <button type="button" role="radio" aria-checked={device === 'desktop'} className={device === 'desktop' ? 'on' : ''} onClick={() => setDevice('desktop')} title="Desktop view">🖥</button>
                <button type="button" role="radio" aria-checked={device === 'mobile'} className={device === 'mobile' ? 'on' : ''} onClick={() => setDevice('mobile')} title="Phone view">📱</button>
              </span>
            </div>
            <div className="pb-stage" ref={stageRef} style={device === 'desktop' ? { height: STAGE_H } : undefined}>
              <iframe
                title="Portfolio preview"
                srcDoc={html}
                sandbox=""
                className={isEmpty ? 'rx-ghosted' : undefined}
                style={device === 'desktop' ? { width: DESKTOP_W, height: STAGE_H / scale, transform: `scale(${scale})`, transformOrigin: 'top left', position: 'absolute', left: 0, top: 0 } : undefined}
              />
              {isEmpty && (
                <div className="rx-overlay">
                  <b>Your website will appear here</b>
                  <span>Start with step 1, copy from your resume, or</span>
                  <button type="button" className="is-btn is-btn-blue is-btn-sm" onClick={() => setData(samplePortfolio)}>Fill with example</button>
                </div>
              )}
            </div>
          </div>
          <p className="rx-note">You get one website file. Open it in any browser or put it online free using the steps below.</p>
        </div>
      </div>
    </div>
  );
}
