import type { ReactNode } from 'react'
import type * as T from '../types'
import SkillLogo from './SkillLogo'

// Dates are plain YYYY-MM-DD, so format in UTC to avoid shifting a month.
const month = (value: string) =>
  new Date(value).toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' })

const range = (start: string, end: string | null) => `${month(start)} – ${end ? month(end) : 'Present'}`

// Education is listed by year only.
const years = (start: string, end: string | null) => {
  const from = start.slice(0, 4)
  const to = end ? end.slice(0, 4) : 'Present'
  // Still studying: the end year is the expected graduation.
  if (end && Number(to) > new Date().getFullYear()) return `Present – ${to}`
  return from === to ? from : `${from} – ${to}`
}

const Tags = ({ items }: { items: string[] }) =>
  items.length > 0 && (
    <ul className="tags">
      {items.map((tag) => <li key={tag}>{tag}</li>)}
    </ul>
  )

const External = ({ href, children }: { href: string | null; children: ReactNode }) =>
  href ? <a href={href} target="_blank" rel="noreferrer">{children}</a> : null

export const Experience = ({ items }: { items: T.Experience[] }) => (
  <ol className="timeline">
    {items.map((job) => (
      <li key={job.id}>
        <p className="muted">{range(job.start_date, job.end_date)}</p>
        <h3>{job.role} <span className="accent">· {job.company}</span></h3>
        {job.location && <p className="muted">{job.location}</p>}
        <ul className="highlights">
          {job.highlights.map((line, i) => <li key={i}>{line}</li>)}
        </ul>
        <Tags items={job.tech_stack} />
      </li>
    ))}
  </ol>
)

export const Projects = ({ items }: { items: T.Project[] }) => (
  <div className="grid projects">
    {items.map((project) => (
      <article className="card" key={project.id}>
        {project.image_url && <img src={project.image_url} alt="" loading="lazy" />}
        <h3>{project.title}</h3>
        <p className="muted">{project.summary}</p>
        {project.description && (
          <details>
            <summary>Details</summary>
            <ul className="highlights">
              {project.description.split('\n').map((line, i) => <li key={i}>{line}</li>)}
            </ul>
          </details>
        )}
        <Tags items={project.tech_stack} />
        <p className="card-links">
          <External href={project.repo_url}>Code ↗</External>
          <External href={project.live_url}>Live ↗</External>
        </p>
      </article>
    ))}
  </div>
)

export const Skills = ({ items }: { items: T.Skill[] }) => (
  <div className="skills">
    {Object.entries(Object.groupBy(items, (skill) => skill.category)).map(([category, skills]) => (
      <div className="card" key={category}>
        <h3>{category}</h3>
        <ul className="tags">
          {(skills ?? []).map((skill) => (
            <li key={skill.id}>
              <SkillLogo name={skill.name} />
              {skill.name}
            </li>
          ))}
        </ul>
      </div>
    ))}
  </div>
)

export const Education = ({ items }: { items: T.Education[] }) => (
  <ol className="timeline">
    {items.map((entry) => (
      <li key={entry.id}>
        <h3>{entry.degree}{entry.field_of_study && `, ${entry.field_of_study}`}</h3>
        <p className="muted">{years(entry.start_date, entry.end_date)}</p>
        <p className="accent">{entry.institution}</p>
        {entry.grade && <p className="muted">Grade: {entry.grade}</p>}
        {entry.description && <p>{entry.description}</p>}
      </li>
    ))}
  </ol>
)

export const Certifications = ({ items }: { items: T.Certification[] }) => (
  <div className="grid">
    {items.map((cert) => (
      <div className="card" key={cert.id}>
        <h3>{cert.name}</h3>
        <p className="muted">
          {cert.issuer}{cert.issued_date && ` · ${month(cert.issued_date)}`}
        </p>
        {cert.description && <p>{cert.description}</p>}
        <p className="card-links"><External href={cert.credential_url}>View credential ↗</External></p>
      </div>
    ))}
  </div>
)

export const About = ({ summary, highlights }: { summary: string; highlights: string[] }) => (
  <div className="about">
    {summary && <p>{summary}</p>}
    <ul className="highlights">
      {highlights.map((line) => <li key={line}>{line}</li>)}
    </ul>
  </div>
)
