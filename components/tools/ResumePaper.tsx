import { lines, list, type Resume, type TemplateId } from '@/lib/resume';

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rp-sec">
      <h2>{title}</h2>
      {children}
    </section>
  );
}

function Bullets({ text }: { text: string }) {
  const items = lines(text);
  if (!items.length) return null;
  return (
    <ul>
      {items.map((t, i) => (
        <li key={i}>{t}</li>
      ))}
    </ul>
  );
}

/** The printable A4 resume. Same data, three looks. */
export default function ResumePaper({ data, template }: { data: Resume; template: TemplateId }) {
  const contact = [data.email, data.phone, data.location, data.linkedin, data.github, data.website].filter(Boolean);
  const skills = list(data.skills);
  const education = data.education.filter(e => e.degree || e.school);
  const experience = data.experience.filter(e => e.role || e.company);
  const projects = data.projects.filter(p => p.name);
  const certs = lines(data.certifications);
  const achievements = lines(data.achievements);

  return (
    <article className={`rp rp-${template}`} aria-label="Resume preview">
      <header className="rp-head">
        <h1>{data.name || 'Your Name'}</h1>
        {data.title && <p className="rp-title">{data.title}</p>}
        {contact.length > 0 && (
          <p className="rp-contact">
            {contact.map((c, i) => (
              <span key={i}>{c}</span>
            ))}
          </p>
        )}
      </header>

      {data.summary && (
        <Section title="Profile">
          <p>{data.summary}</p>
        </Section>
      )}

      {skills.length > 0 && (
        <Section title="Skills">
          {template === 'classic' ? (
            <p>{skills.join(' · ')}</p>
          ) : (
            <p className="rp-chips">
              {skills.map(s => (
                <span key={s}>{s}</span>
              ))}
            </p>
          )}
        </Section>
      )}

      {education.length > 0 && (
        <Section title="Education">
          {education.map((e, i) => (
            <div className="rp-item" key={i}>
              <div className="rp-row">
                <b>{e.degree}</b>
                <span>{e.year}</span>
              </div>
              <div className="rp-row sub">
                <span>{e.school}</span>
                <span>{e.score}</span>
              </div>
            </div>
          ))}
        </Section>
      )}

      {experience.length > 0 && (
        <Section title="Experience">
          {experience.map((e, i) => (
            <div className="rp-item" key={i}>
              <div className="rp-row">
                <b>
                  {e.role}
                  {e.company && <span className="rp-at"> · {e.company}</span>}
                </b>
                <span>{e.duration}</span>
              </div>
              <Bullets text={e.points} />
            </div>
          ))}
        </Section>
      )}

      {projects.length > 0 && (
        <Section title="Projects">
          {projects.map((p, i) => (
            <div className="rp-item" key={i}>
              <div className="rp-row">
                <b>
                  {p.name}
                  {p.tech && <span className="rp-at"> · {p.tech}</span>}
                </b>
                {p.link && <span>{p.link}</span>}
              </div>
              <Bullets text={p.points} />
            </div>
          ))}
        </Section>
      )}

      {certs.length > 0 && (
        <Section title="Certifications">
          <ul>
            {certs.map((c, i) => (
              <li key={i}>{c}</li>
            ))}
          </ul>
        </Section>
      )}

      {achievements.length > 0 && (
        <Section title="Achievements">
          <ul>
            {achievements.map((c, i) => (
              <li key={i}>{c}</li>
            ))}
          </ul>
        </Section>
      )}
    </article>
  );
}
