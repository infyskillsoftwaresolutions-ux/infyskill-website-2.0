import { lines, list, type Resume, type TemplateId } from '@/lib/resume';

function Sec({ title, children }: { title: string; children: React.ReactNode }) {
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

/** The printable A4 resume. One set of data, three designs. */
export default function ResumePaper({ data, template, accent }: { data: Resume; template: TemplateId; accent: string }) {
  const contact = [
    ['✉', data.email],
    ['☎', data.phone],
    ['⌖', data.location],
    ['in', data.linkedin],
    ['⌘', data.github],
    ['↗', data.website],
  ].filter(([, v]) => v) as [string, string][];
  const skills = list(data.skills);
  const education = data.education.filter(e => e.degree || e.school);
  const experience = data.experience.filter(e => e.role || e.company);
  const projects = data.projects.filter(p => p.name);
  const certs = lines(data.certifications);
  const achievements = lines(data.achievements);

  const Summary = data.summary ? (
    <Sec title="Profile">
      <p>{data.summary}</p>
    </Sec>
  ) : null;

  const Skills = skills.length ? (
    <Sec title="Skills">
      <div className="rp-chips">
        {skills.map(s => (
          <span key={s}>{s}</span>
        ))}
      </div>
    </Sec>
  ) : null;

  const Education = education.length ? (
    <Sec title="Education">
      {education.map((e, i) => (
        <div className="rp-item" key={i}>
          <div className="rp-row">
            <b>{e.degree}</b>
            <span className="rp-date">{e.year}</span>
          </div>
          <div className="rp-row rp-sub">
            <span>{e.school}</span>
            {e.score && <span>{e.score}</span>}
          </div>
        </div>
      ))}
    </Sec>
  ) : null;

  const Experience = experience.length ? (
    <Sec title="Experience">
      {experience.map((e, i) => (
        <div className="rp-item" key={i}>
          <div className="rp-row">
            <b>{e.role}</b>
            <span className="rp-date">{e.duration}</span>
          </div>
          {e.company && <div className="rp-org">{e.company}</div>}
          <Bullets text={e.points} />
        </div>
      ))}
    </Sec>
  ) : null;

  const Projects = projects.length ? (
    <Sec title="Projects">
      {projects.map((p, i) => (
        <div className="rp-item" key={i}>
          <div className="rp-row">
            <b>{p.name}</b>
            {p.link && <span className="rp-date">{p.link}</span>}
          </div>
          {p.tech && <div className="rp-org">{p.tech}</div>}
          <Bullets text={p.points} />
        </div>
      ))}
    </Sec>
  ) : null;

  const Certs = certs.length ? (
    <Sec title="Certifications">
      <ul>
        {certs.map((c, i) => (
          <li key={i}>{c}</li>
        ))}
      </ul>
    </Sec>
  ) : null;

  const Achievements = achievements.length ? (
    <Sec title="Achievements">
      <ul>
        {achievements.map((c, i) => (
          <li key={i}>{c}</li>
        ))}
      </ul>
    </Sec>
  ) : null;

  const style = { '--rp-accent': accent } as React.CSSProperties;

  if (template === 'modern') {
    return (
      <article className="rp rp-modern" style={style} aria-label="Resume preview">
        <aside className="rp-side">
          <div className="rp-avatar" aria-hidden="true">
            {(data.name || 'Y N')
              .split(' ')
              .filter(Boolean)
              .slice(0, 2)
              .map(w => w[0]?.toUpperCase())
              .join('')}
          </div>
          {contact.length > 0 && (
            <Sec title="Contact">
              <ul className="rp-contact-list">
                {contact.map(([icon, v]) => (
                  <li key={v}>
                    <i aria-hidden="true">{icon}</i>
                    <span>{v}</span>
                  </li>
                ))}
              </ul>
            </Sec>
          )}
          {Skills}
          {Education}
          {Certs}
        </aside>
        <main className="rp-main">
          <header className="rp-head">
            <h1>{data.name || 'Your Name'}</h1>
            {data.title && <p className="rp-title">{data.title}</p>}
          </header>
          {Summary}
          {Experience}
          {Projects}
          {Achievements}
        </main>
      </article>
    );
  }

  return (
    <article className={`rp rp-${template}`} style={style} aria-label="Resume preview">
      <header className="rp-head">
        <h1>{data.name || 'Your Name'}</h1>
        {data.title && <p className="rp-title">{data.title}</p>}
        {contact.length > 0 && (
          <p className="rp-contact">
            {contact.map(([, v]) => (
              <span key={v}>{v}</span>
            ))}
          </p>
        )}
      </header>
      {Summary}
      {Skills}
      {Experience}
      {Projects}
      {Education}
      {Certs}
      {Achievements}
    </article>
  );
}
