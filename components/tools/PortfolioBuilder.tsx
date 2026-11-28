'use client';

import { useEffect, useMemo, useState } from 'react';
import { buildPortfolioHtml, emptyPortfolio, samplePortfolio, themes, type Portfolio, type PortfolioProject, type ThemeId } from '@/lib/portfolio';

const STORE = 'infyskill-portfolio-v1';
const RESUME_STORE = 'infyskill-resume-v1';

type Field = { key: keyof Portfolio; label: string; placeholder?: string };

const basics: Field[] = [
  { key: 'name', label: 'Full name', placeholder: 'e.g. Priya Sharma' },
  { key: 'role', label: 'What you do', placeholder: 'e.g. Aspiring Data Analyst' },
  { key: 'location', label: 'City', placeholder: 'e.g. Visakhapatnam, India' },
  { key: 'email', label: 'Email', placeholder: 'you@email.com' },
  { key: 'phone', label: 'Phone (optional)' },
  { key: 'linkedin', label: 'LinkedIn link', placeholder: 'https://linkedin.com/in/…' },
  { key: 'github', label: 'GitHub link', placeholder: 'https://github.com/…' },
  { key: 'resumeLink', label: 'Resume link (optional)', placeholder: 'Google Drive link to your PDF' },
];

function Group({ title, tip, open = false, children }: { title: string; tip?: string; open?: boolean; children: React.ReactNode }) {
  return (
    <details className="rb-group" open={open}>
      <summary>{title}</summary>
      {tip && <p className="rb-tip">💡 {tip}</p>}
      <div className="rb-fields">{children}</div>
    </details>
  );
}

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'my';

export default function PortfolioBuilder() {
  const [data, setData] = useState<Portfolio>(emptyPortfolio);
  const [theme, setTheme] = useState<ThemeId>('light');
  const [loaded, setLoaded] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORE);
      if (raw) {
        const saved = JSON.parse(raw);
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setData({ ...emptyPortfolio, ...saved.data });
        setTheme(saved.theme ?? 'light');
      }
    } catch {}
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    const t = setTimeout(() => {
      try {
        localStorage.setItem(STORE, JSON.stringify({ data, theme }));
      } catch {}
    }, 400);
    return () => clearTimeout(t);
  }, [data, theme, loaded]);

  const html = useMemo(() => buildPortfolioHtml(data, theme), [data, theme]);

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
        education: (r.education || []).filter((e: { degree: string }) => e.degree).map((e: { degree: string; school: string; year: string }) => `${e.degree} — ${e.school}${e.year ? ` (${e.year})` : ''}`).join('\n') || d.education,
        experience: (r.experience || []).filter((e: { role: string }) => e.role).map((e: { role: string; company: string; duration: string }) => `${e.role} — ${e.company}${e.duration ? ` (${e.duration})` : ''}`).join('\n') || d.experience,
        projects: (r.projects || []).filter((p: { name: string }) => p.name).length
          ? r.projects.filter((p: { name: string }) => p.name).map((p: { name: string; tech: string; link: string; points: string }) => ({ name: p.name, tech: p.tech, github: link(p.link), live: '', description: (p.points || '').split('\n')[0] || '' }))
          : d.projects,
      }));
      setNotice('Details copied from your resume. Review them below.');
    } catch {
      setNotice('Could not read your saved resume.');
    }
  }

  function download() {
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${slug(data.name)}-portfolio.html`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <div className="rb">
      <div className="rb-form">
        <div className="rb-top">
          <button type="button" className="ce-ghost" onClick={importFromResume}>Copy from my resume</button>
          <button type="button" className="ce-ghost" onClick={() => setData(samplePortfolio)}>Fill with example</button>
          <button type="button" className="ce-ghost" onClick={() => { if (confirm('Clear everything and start again?')) setData(emptyPortfolio); }}>Start fresh</button>
        </div>
        {notice && <p className="is-form-msg ok" style={{ marginBottom: 12 }}>{notice}</p>}

        <Group title="1. About you" open>
          <div className="rb-two">
            {basics.map(f => (
              <label key={f.key}>
                {f.label}
                <input value={data[f.key] as string} placeholder={f.placeholder} onChange={e => set(f.key, e.target.value as never)} />
              </label>
            ))}
          </div>
          <label>
            Short introduction
            <textarea rows={4} value={data.about} onChange={e => set('about', e.target.value)} placeholder="2–3 lines about who you are and what you enjoy building." />
          </label>
        </Group>

        <Group title="2. Skills" tip="Separate with commas.">
          <textarea rows={3} value={data.skills} onChange={e => set('skills', e.target.value)} placeholder="HTML, CSS, JavaScript, Python" />
        </Group>

        <Group title="3. Projects" tip="Your best 2–4 projects. Add GitHub and live links so visitors can try them.">
          {data.projects.map((p, i) => (
            <div className="rb-item" key={i}>
              <div className="rb-two">
                <label>Project name<input value={p.name} onChange={e => updateProject(i, { name: e.target.value })} /></label>
                <label>Technologies<input value={p.tech} onChange={e => updateProject(i, { tech: e.target.value })} placeholder="React, Node.js" /></label>
                <label>GitHub link<input value={p.github} onChange={e => updateProject(i, { github: e.target.value })} placeholder="https://github.com/…" /></label>
                <label>Live link<input value={p.live} onChange={e => updateProject(i, { live: e.target.value })} placeholder="optional" /></label>
              </div>
              <label>What it does<textarea rows={2} value={p.description} onChange={e => updateProject(i, { description: e.target.value })} /></label>
              <button type="button" className="rb-remove" onClick={() => setData(d => ({ ...d, projects: d.projects.filter((_, j) => j !== i) }))}>Remove</button>
            </div>
          ))}
          <button type="button" className="rb-add" onClick={() => setData(d => ({ ...d, projects: [...d.projects, { name: '', description: '', tech: '', github: '', live: '' }] }))}>+ Add project</button>
        </Group>

        <Group title="4. Experience" tip="Internships or jobs, one per line.">
          <textarea rows={3} value={data.experience} onChange={e => set('experience', e.target.value)} placeholder="Support Engineer Intern — Company (2025)" />
        </Group>

        <Group title="5. Education" tip="One per line.">
          <textarea rows={3} value={data.education} onChange={e => set('education', e.target.value)} placeholder="B.Tech, CSE — College name (2022 – 2026)" />
        </Group>
      </div>

      <div className="rb-preview">
        <div className="rb-toolbar">
          <div className="rb-templates" role="radiogroup" aria-label="Portfolio theme">
            {themes.map(t => (
              <button key={t.id} type="button" role="radio" aria-checked={theme === t.id} className={theme === t.id ? 'on' : ''} onClick={() => setTheme(t.id)}>
                {t.label}
              </button>
            ))}
          </div>
          <button type="button" className="is-btn is-btn-blue is-btn-sm" onClick={download}>
            ⬇ Download website
          </button>
        </div>
        <div className="pb-frame">
          <div className="pb-dots" aria-hidden="true"><i /><i /><i /><span>{slug(data.name)}-portfolio.html</span></div>
          <iframe title="Portfolio preview" srcDoc={html} sandbox="" />
        </div>
        <p className="ce-note">You get one file you can open in any browser or put online for free. Steps are below.</p>
      </div>
    </div>
  );
}
