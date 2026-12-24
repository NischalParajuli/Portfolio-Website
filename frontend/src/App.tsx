import { useCallback, useEffect, useState } from 'react'
import { getPortfolio } from './api'
import Nav from './components/Nav'
import Hero from './components/Hero'
import Contact from './components/Contact'
import { About, Certifications, Education, Experience, Projects, Skills } from './components/Sections'
import type { Portfolio } from './types'
import { useSmoothScroll } from './useSmoothScroll'

export default function App() {
  const [data, setData] = useState<Portfolio | null>(null)
  const [error, setError] = useState('')
  useSmoothScroll()

  const load = useCallback(() => {
    setError('')
    getPortfolio()
      .then(setData)
      .catch(() => setError('Could not load the portfolio.'))
  }, [])

  useEffect(load, [load])

  useEffect(() => {
    if (data?.profile) document.title = `${data.profile.full_name} | Portfolio`
  }, [data])

  if (error)
    return (
      <main className="status">
        <p>{error}</p>
        <button className="button" onClick={load}>Try again</button>
      </main>
    )
  if (!data) return <main className="status">Loading…</main>

  const { profile, experiences, projects, skills, education, certifications } = data
  const highlights = profile?.highlights ?? []
  // Empty sections are left out of both the page and the menu.
  const sections = [
    { id: 'about', title: 'About', count: (profile?.summary ? 1 : 0) + highlights.length, body: <About summary={profile?.summary ?? ''} highlights={highlights} /> },
    { id: 'projects', title: 'Projects', count: projects.length, body: <Projects items={projects} /> },
    { id: 'skills', title: 'Skills', count: skills.length, body: <Skills items={skills} /> },
    { id: 'experience', title: 'Experience', count: experiences.length, body: <Experience items={experiences} /> },
    { id: 'education', title: 'Education', count: education.length, body: <Education items={education} /> },
    { id: 'certificates', title: 'Certificates', count: certifications.length, body: <Certifications items={certifications} /> },
  ].filter((section) => section.count > 0)

  const links = [...sections, { id: 'contact', title: 'Contact' }]

  return (
    <>
      <Nav name={profile?.full_name} links={links} />
      <main>
        <Hero profile={profile} />
        {sections.map(({ id, title, body }) => (
          <section id={id} key={id} className="container section">
            <h2>{title}</h2>
            {body}
          </section>
        ))}
        <Contact profile={profile} />
      </main>
      <footer className="container footer">
        © {new Date().getFullYear()} {profile?.full_name}
      </footer>
    </>
  )
}
