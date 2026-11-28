'use client';

import { useEffect, useState } from 'react';
import ResumePaper from './ResumePaper';
import { emptyResume, sampleResume, templates, type Education, type Experience, type Project, type Resume, type TemplateId } from '@/lib/resume';

const STORE = 'infyskill-resume-v1';

type Field = { key: keyof Resume; label: string; placeholder?: string; type?: string };

const personal: Field[] = [
  { key: 'name', label: 'Full name', placeholder: 'e.g. Priya Sharma' },
  { key: 'title', label: 'Headline', placeholder: 'e.g. Final-year B.Tech (CSE) student' },
  { key: 'email', label: 'Email', placeholder: 'you@email.com', type: 'email' },
  { key: 'phone', label: 'Phone', placeholder: '+91 98765 43210', type: 'tel' },
  { key: 'location', label: 'City', placeholder: 'e.g. Visakhapatnam' },
  { key: 'linkedin', label: 'LinkedIn', placeholder: 'linkedin.com/in/yourname' },
  { key: 'github', label: 'GitHub', placeholder: 'github.com/yourname' },
  { key: 'website', label: 'Portfolio website', placeholder: 'optional' },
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

export default function ResumeBuilder() {
  const [data, setData] = useState<Resume>(emptyResume);
  const [template, setTemplate] = useState<TemplateId>('classic');
  const [loaded, setLoaded] = useState(false);

  // Restore saved work from this browser.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORE);
      if (raw) {
        const saved = JSON.parse(raw);
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setData({ ...emptyResume, ...saved.data });
        setTemplate(saved.template ?? 'classic');
      }
    } catch {}
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    const t = setTimeout(() => {
      try {
        localStorage.setItem(STORE, JSON.stringify({ data, template }));
      } catch {}
    }, 400);
    return () => clearTimeout(t);
  }, [data, template, loaded]);

  const set = <K extends keyof Resume>(key: K, value: Resume[K]) => setData(d => ({ ...d, [key]: value }));

  function updateItem<T>(key: 'education' | 'experience' | 'projects', index: number, patch: Partial<T>) {
    setData(d => ({ ...d, [key]: (d[key] as T[]).map((item, i) => (i === index ? { ...item, ...patch } : item)) }));
  }
  function addItem(key: 'education' | 'experience' | 'projects') {
    const blank = { education: { degree: '', school: '', year: '', score: '' }, experience: { role: '', company: '', duration: '', points: '' }, projects: { name: '', tech: '', link: '', points: '' } }[key];
    setData(d => ({ ...d, [key]: [...(d[key] as object[]), blank] }));
  }
  function removeItem(key: 'education' | 'experience' | 'projects', index: number) {
    setData(d => ({ ...d, [key]: (d[key] as object[]).filter((_, i) => i !== index) }));
  }

  return (
    <div className="rb">
      <div className="rb-form">
        <div className="rb-top">
          <button type="button" className="ce-ghost" onClick={() => setData(sampleResume)}>Fill with example</button>
          <button
            type="button"
            className="ce-ghost"
            onClick={() => {
              if (confirm('Clear everything and start again?')) setData(emptyResume);
            }}
          >
            Start fresh
          </button>
        </div>

        <Group title="1. Personal details" open>
          <div className="rb-two">
            {personal.map(f => (
              <label key={f.key}>
                {f.label}
                <input type={f.type ?? 'text'} value={data[f.key] as string} placeholder={f.placeholder} onChange={e => set(f.key, e.target.value as never)} />
              </label>
            ))}
          </div>
        </Group>

        <Group title="2. Profile summary" tip="2–3 lines: who you are, your strongest skills and the role you want.">
          <textarea rows={4} value={data.summary} onChange={e => set('summary', e.target.value)} placeholder="Computer Science student skilled in Python and web development…" />
        </Group>

        <Group title="3. Skills" tip="Separate skills with commas. Put the most relevant ones first.">
          <textarea rows={3} value={data.skills} onChange={e => set('skills', e.target.value)} placeholder="Python, Java, SQL, React, Communication" />
        </Group>

        <Group title="4. Education" tip="Start with your current degree.">
          {data.education.map((e, i) => (
            <div className="rb-item" key={i}>
              <div className="rb-two">
                <label>Degree / course<input value={e.degree} onChange={ev => updateItem<Education>('education', i, { degree: ev.target.value })} placeholder="B.Tech, CSE" /></label>
                <label>College / school<input value={e.school} onChange={ev => updateItem<Education>('education', i, { school: ev.target.value })} /></label>
                <label>Years<input value={e.year} onChange={ev => updateItem<Education>('education', i, { year: ev.target.value })} placeholder="2022 – 2026" /></label>
                <label>CGPA / %<input value={e.score} onChange={ev => updateItem<Education>('education', i, { score: ev.target.value })} placeholder="CGPA 8.2" /></label>
              </div>
              <button type="button" className="rb-remove" onClick={() => removeItem('education', i)}>Remove</button>
            </div>
          ))}
          <button type="button" className="rb-add" onClick={() => addItem('education')}>+ Add education</button>
        </Group>

        <Group title="5. Internships & experience" tip="One achievement per line. Start each line with an action word: Built, Fixed, Led, Improved.">
          {data.experience.map((e, i) => (
            <div className="rb-item" key={i}>
              <div className="rb-two">
                <label>Role<input value={e.role} onChange={ev => updateItem<Experience>('experience', i, { role: ev.target.value })} placeholder="Support Engineer Intern" /></label>
                <label>Company<input value={e.company} onChange={ev => updateItem<Experience>('experience', i, { company: ev.target.value })} /></label>
                <label>Duration<input value={e.duration} onChange={ev => updateItem<Experience>('experience', i, { duration: ev.target.value })} placeholder="Jun 2025 – Aug 2025" /></label>
              </div>
              <label>What you did (one per line)<textarea rows={3} value={e.points} onChange={ev => updateItem<Experience>('experience', i, { points: ev.target.value })} /></label>
              <button type="button" className="rb-remove" onClick={() => removeItem('experience', i)}>Remove</button>
            </div>
          ))}
          <button type="button" className="rb-add" onClick={() => addItem('experience')}>+ Add internship / experience</button>
        </Group>

        <Group title="6. Projects" tip="Freshers: projects matter most. Say what you built, the tools used and the result.">
          {data.projects.map((p, i) => (
            <div className="rb-item" key={i}>
              <div className="rb-two">
                <label>Project name<input value={p.name} onChange={ev => updateItem<Project>('projects', i, { name: ev.target.value })} /></label>
                <label>Technologies<input value={p.tech} onChange={ev => updateItem<Project>('projects', i, { tech: ev.target.value })} placeholder="React, Node.js" /></label>
              </div>
              <label>Link (GitHub / live)<input value={p.link} onChange={ev => updateItem<Project>('projects', i, { link: ev.target.value })} placeholder="optional" /></label>
              <label>Highlights (one per line)<textarea rows={3} value={p.points} onChange={ev => updateItem<Project>('projects', i, { points: ev.target.value })} /></label>
              <button type="button" className="rb-remove" onClick={() => removeItem('projects', i)}>Remove</button>
            </div>
          ))}
          <button type="button" className="rb-add" onClick={() => addItem('projects')}>+ Add project</button>
        </Group>

        <Group title="7. Certifications" tip="One per line, e.g. course name — organisation.">
          <textarea rows={3} value={data.certifications} onChange={e => set('certifications', e.target.value)} />
        </Group>

        <Group title="8. Achievements" tip="Contests, awards, events you organised. One per line.">
          <textarea rows={3} value={data.achievements} onChange={e => set('achievements', e.target.value)} />
        </Group>
      </div>

      <div className="rb-preview">
        <div className="rb-toolbar">
          <div className="rb-templates" role="radiogroup" aria-label="Resume template">
            {templates.map(t => (
              <button key={t.id} type="button" role="radio" aria-checked={template === t.id} className={template === t.id ? 'on' : ''} onClick={() => setTemplate(t.id)} title={t.note}>
                {t.label}
              </button>
            ))}
          </div>
          <button type="button" className="is-btn is-btn-blue is-btn-sm" onClick={() => window.print()}>
            ⬇ Download PDF
          </button>
        </div>
        <div className="rb-paper-wrap">
          <ResumePaper data={data} template={template} />
        </div>
        <p className="ce-note">In the print window, choose “Save as PDF”. Your resume is saved in this browser only.</p>
      </div>
    </div>
  );
}
