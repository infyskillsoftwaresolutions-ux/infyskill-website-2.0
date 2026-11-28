'use client';

import { useEffect, useMemo, useState } from 'react';
import ResumePaper from './ResumePaper';
import { accents, emptyResume, sampleResume, scoreResume, templates, type Education, type Experience, type Project, type Resume, type TemplateId } from '@/lib/resume';

const STORE = 'infyskill-resume-v1';

type ListKey = 'education' | 'experience' | 'projects';

const steps = [
  { id: 'personal', label: 'Personal', icon: '👤' },
  { id: 'summary', label: 'Summary', icon: '✍️' },
  { id: 'skills', label: 'Skills', icon: '⚡' },
  { id: 'education', label: 'Education', icon: '🎓' },
  { id: 'experience', label: 'Experience', icon: '💼' },
  { id: 'projects', label: 'Projects', icon: '🛠️' },
  { id: 'extras', label: 'Extras', icon: '🏅' },
] as const;
type StepId = (typeof steps)[number]['id'];

const blank = {
  education: { degree: '', school: '', year: '', score: '' },
  experience: { role: '', company: '', duration: '', points: '' },
  projects: { name: '', tech: '', link: '', points: '' },
};

function Input({ label, value, onChange, placeholder, type = 'text', wide = false }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; type?: string; wide?: boolean }) {
  return (
    <label className={`rx-field${wide ? ' wide' : ''}`}>
      <span>{label}</span>
      <input type={type} value={value} placeholder={placeholder} onChange={e => onChange(e.target.value)} />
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

export default function ResumeBuilder() {
  const [data, setData] = useState<Resume>(emptyResume);
  const [template, setTemplate] = useState<TemplateId>('modern');
  const [accent, setAccent] = useState(accents[0].value);
  const [step, setStep] = useState<StepId>('personal');
  const [view, setView] = useState<'edit' | 'preview'>('edit');
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORE);
      if (raw) {
        const saved = JSON.parse(raw);
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setData({ ...emptyResume, ...saved.data });
        if (saved.template) setTemplate(saved.template);
        if (saved.accent) setAccent(saved.accent);
      }
      // Shareable demo links: /resume-builder?example=1&template=classic
      const params = new URLSearchParams(window.location.search);
      if (params.has('example')) setData(sampleResume);
      const t = params.get('template');
      if (t && templates.some(x => x.id === t)) setTemplate(t as TemplateId);
    } catch {}
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    const t = setTimeout(() => {
      try {
        localStorage.setItem(STORE, JSON.stringify({ data, template, accent }));
      } catch {}
    }, 400);
    return () => clearTimeout(t);
  }, [data, template, accent, loaded]);

  const score = useMemo(() => scoreResume(data), [data]);
  const isEmpty = !data.name && !data.summary && !data.skills && !data.education.some(e => e.degree) && !data.projects.some(p => p.name);
  const stepIndex = steps.findIndex(s => s.id === step);

  const set = <K extends keyof Resume>(key: K, value: Resume[K]) => setData(d => ({ ...d, [key]: value }));
  function update<T>(key: ListKey, i: number, patch: Partial<T>) {
    setData(d => ({ ...d, [key]: (d[key] as T[]).map((item, j) => (j === i ? { ...item, ...patch } : item)) }));
  }
  const add = (key: ListKey) => setData(d => ({ ...d, [key]: [...(d[key] as object[]), blank[key]] }));
  const remove = (key: ListKey, i: number) => setData(d => ({ ...d, [key]: (d[key] as object[]).filter((_, j) => j !== i) }));

  function download() {
    setView('preview');
    setTimeout(() => window.print(), 50);
  }

  return (
    <div className="rx" data-view={view}>
      {/* Top bar: strength meter and main actions */}
      <div className="rx-bar">
        <div className="rx-strength">
          <div className="rx-strength-top">
            <b>Resume strength</b>
            <span className={score.value >= 80 ? 'good' : score.value >= 50 ? 'ok' : 'low'}>{score.value}%</span>
          </div>
          <div className="rx-meter"><i style={{ width: `${score.value}%` }} /></div>
          <small>{score.tip}</small>
        </div>
        <div className="rx-bar-actions">
          <button type="button" className="rx-ghost" onClick={() => setData(sampleResume)}>Fill with example</button>
          <button type="button" className="rx-ghost" onClick={() => { if (confirm('Clear everything and start again?')) { setData(emptyResume); setStep('personal'); } }}>Start fresh</button>
          <button type="button" className="is-btn is-btn-blue is-btn-sm" onClick={download}>⬇ Download PDF</button>
        </div>
      </div>

      {/* Phone: switch between editing and preview */}
      <div className="rx-switch" role="tablist" aria-label="Edit or preview">
        <button type="button" role="tab" aria-selected={view === 'edit'} className={view === 'edit' ? 'on' : ''} onClick={() => setView('edit')}>✏️ Edit</button>
        <button type="button" role="tab" aria-selected={view === 'preview'} className={view === 'preview' ? 'on' : ''} onClick={() => setView('preview')}>👁 Preview</button>
      </div>

      <div className="rx-grid">
        <div className="rx-edit">
          <nav className="rx-steps" aria-label="Resume sections">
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
                <h2>
                  {
                    {
                      personal: 'Your personal details',
                      summary: 'Profile summary',
                      skills: 'Your skills',
                      education: 'Education',
                      experience: 'Internships & experience',
                      projects: 'Projects',
                      extras: 'Certifications & achievements',
                    }[step]
                  }
                </h2>
              </div>
            </div>

            {step === 'personal' && (
              <div className="rx-fields">
                <Input wide label="Full name" value={data.name} onChange={v => set('name', v)} placeholder="e.g. Priya Sharma" />
                <Input wide label="Headline" value={data.title} onChange={v => set('title', v)} placeholder="e.g. Final-year B.Tech (CSE) student · Aspiring Data Analyst" />
                <Input label="Email" type="email" value={data.email} onChange={v => set('email', v)} placeholder="you@email.com" />
                <Input label="Phone" type="tel" value={data.phone} onChange={v => set('phone', v)} placeholder="+91 98765 43210" />
                <Input label="City" value={data.location} onChange={v => set('location', v)} placeholder="e.g. Visakhapatnam" />
                <Input label="LinkedIn" value={data.linkedin} onChange={v => set('linkedin', v)} placeholder="linkedin.com/in/yourname" />
                <Input label="GitHub" value={data.github} onChange={v => set('github', v)} placeholder="github.com/yourname" />
                <Input label="Portfolio (optional)" value={data.website} onChange={v => set('website', v)} placeholder="yourname.github.io" />
              </div>
            )}

            {step === 'summary' && (
              <div className="rx-fields">
                <Area label="About you in 2–3 lines" value={data.summary} onChange={v => set('summary', v)} rows={6} placeholder="Computer Science student skilled in Python and web development. Built 3 projects and completed an internship. Looking for a software developer role." hint="Say who you are, your strongest skills and the job you want." />
              </div>
            )}

            {step === 'skills' && (
              <div className="rx-fields">
                <Area label="Skills (separate with commas)" value={data.skills} onChange={v => set('skills', v)} rows={4} placeholder="Python, Java, SQL, React, Git, Communication" hint="Put the skills that match the job first. 8–12 skills is ideal." />
              </div>
            )}

            {step === 'education' && (
              <div className="rx-list">
                {data.education.map((e, i) => (
                  <div className="rx-entry" key={i}>
                    <div className="rx-entry-head"><b>{e.degree || `Education ${i + 1}`}</b><button type="button" onClick={() => remove('education', i)}>Remove</button></div>
                    <div className="rx-fields">
                      <Input wide label="Degree / course" value={e.degree} onChange={v => update<Education>('education', i, { degree: v })} placeholder="B.Tech, Computer Science and Engineering" />
                      <Input wide label="College / school" value={e.school} onChange={v => update<Education>('education', i, { school: v })} />
                      <Input label="Years" value={e.year} onChange={v => update<Education>('education', i, { year: v })} placeholder="2022 – 2026" />
                      <Input label="CGPA / %" value={e.score} onChange={v => update<Education>('education', i, { score: v })} placeholder="CGPA 8.2" />
                    </div>
                  </div>
                ))}
                <button type="button" className="rx-add" onClick={() => add('education')}>+ Add education</button>
              </div>
            )}

            {step === 'experience' && (
              <div className="rx-list">
                {data.experience.length === 0 && <p className="rx-empty">No internship yet? That&apos;s fine. Skip this step and add strong projects instead.</p>}
                {data.experience.map((e, i) => (
                  <div className="rx-entry" key={i}>
                    <div className="rx-entry-head"><b>{e.role || `Experience ${i + 1}`}</b><button type="button" onClick={() => remove('experience', i)}>Remove</button></div>
                    <div className="rx-fields">
                      <Input label="Role" value={e.role} onChange={v => update<Experience>('experience', i, { role: v })} placeholder="Support Engineer Intern" />
                      <Input label="Company" value={e.company} onChange={v => update<Experience>('experience', i, { company: v })} />
                      <Input wide label="Duration" value={e.duration} onChange={v => update<Experience>('experience', i, { duration: v })} placeholder="Jun 2025 – Aug 2025" />
                      <Area label="What you did (one point per line)" value={e.points} onChange={v => update<Experience>('experience', i, { points: v })} rows={4} hint="Start with action words: Built, Fixed, Improved, Led." />
                    </div>
                  </div>
                ))}
                <button type="button" className="rx-add" onClick={() => add('experience')}>+ Add internship / experience</button>
              </div>
            )}

            {step === 'projects' && (
              <div className="rx-list">
                {data.projects.map((p, i) => (
                  <div className="rx-entry" key={i}>
                    <div className="rx-entry-head"><b>{p.name || `Project ${i + 1}`}</b><button type="button" onClick={() => remove('projects', i)}>Remove</button></div>
                    <div className="rx-fields">
                      <Input label="Project name" value={p.name} onChange={v => update<Project>('projects', i, { name: v })} />
                      <Input label="Technologies" value={p.tech} onChange={v => update<Project>('projects', i, { tech: v })} placeholder="React, Node.js" />
                      <Input wide label="Link (GitHub / live)" value={p.link} onChange={v => update<Project>('projects', i, { link: v })} placeholder="optional" />
                      <Area label="Highlights (one point per line)" value={p.points} onChange={v => update<Project>('projects', i, { points: v })} rows={3} hint="What you built, the tools used and the result." />
                    </div>
                  </div>
                ))}
                <button type="button" className="rx-add" onClick={() => add('projects')}>+ Add project</button>
              </div>
            )}

            {step === 'extras' && (
              <div className="rx-fields">
                <Area label="Certifications (one per line)" value={data.certifications} onChange={v => set('certifications', v)} rows={3} placeholder="Python Programming — InfySkill EduTech" />
                <Area label="Achievements (one per line)" value={data.achievements} onChange={v => set('achievements', v)} rows={3} placeholder="Winner, college coding contest 2025" />
              </div>
            )}

            <div className="rx-nav">
              <button type="button" className="rx-ghost" disabled={stepIndex === 0} onClick={() => setStep(steps[stepIndex - 1].id)}>← Back</button>
              {stepIndex < steps.length - 1 ? (
                <button type="button" className="is-btn is-btn-blue is-btn-sm" onClick={() => setStep(steps[stepIndex + 1].id)}>Next: {steps[stepIndex + 1].label} →</button>
              ) : (
                <button type="button" className="is-btn is-btn-blue is-btn-sm" onClick={download}>⬇ Download PDF</button>
              )}
            </div>
          </div>
        </div>

        <div className="rx-preview">
          <div className="rx-design">
            <div className="rx-templates" role="radiogroup" aria-label="Template">
              {templates.map(t => (
                <button key={t.id} type="button" role="radio" aria-checked={template === t.id} className={template === t.id ? 'on' : ''} onClick={() => setTemplate(t.id)} title={t.note}>
                  <span className={`rx-thumb rx-thumb-${t.id}`} aria-hidden="true"><i /><i /><i /></span>
                  {t.label}
                </button>
              ))}
            </div>
            <div className="rx-colors" role="radiogroup" aria-label="Colour">
              {accents.map(a => (
                <button key={a.value} type="button" role="radio" aria-checked={accent === a.value} aria-label={a.label} title={a.label} className={accent === a.value ? 'on' : ''} style={{ background: a.value }} onClick={() => setAccent(a.value)} />
              ))}
            </div>
          </div>
          <div className="rx-paper-wrap">
            <div className={isEmpty ? 'rx-ghosted' : undefined}>
              <ResumePaper data={isEmpty ? sampleResume : data} template={template} accent={accent} />
            </div>
            {isEmpty && (
              <div className="rx-overlay">
                <b>Your resume will appear here</b>
                <span>Start typing on the left, or</span>
                <button type="button" className="is-btn is-btn-blue is-btn-sm" onClick={() => setData(sampleResume)}>Fill with example</button>
              </div>
            )}
          </div>
          <p className="rx-ats">✅ <b>ATS-friendly:</b> real text, standard fonts and section names, so company hiring software can read your resume. {templates.find(t => t.id === template)?.note}</p>
          <p className="rx-note">In the print window choose “Save as PDF”. Your details stay in this browser only.</p>
        </div>
      </div>
    </div>
  );
}
