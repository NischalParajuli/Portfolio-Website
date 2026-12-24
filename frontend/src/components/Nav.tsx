import { useEffect, useState } from 'react'

type Theme = 'light' | 'dark'

interface Props {
  name?: string
  links: { id: string; title: string }[]
}

function initialTheme(): Theme {
  const saved = localStorage.getItem('theme')
  if (saved === 'light' || saved === 'dark') return saved
  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'
}

export default function Nav({ name, links }: Props) {
  const [open, setOpen] = useState(false)
  const [theme, setTheme] = useState<Theme>(initialTheme)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  const toggleTheme = () => {
    const next: Theme = theme === 'dark' ? 'light' : 'dark'
    localStorage.setItem('theme', next)
    setTheme(next)
  }

  return (
    <header className="nav">
      <div className="container nav-inner">
        <a href="#home" className="brand">{name?.split(' ')[0] || 'Portfolio'}<span>.</span></a>
        <nav className={open ? 'nav-links open' : 'nav-links'}>
          {links.map(({ id, title }) => (
            <a key={id} href={`#${id}`} onClick={() => setOpen(false)}>{title}</a>
          ))}
        </nav>
        <button className="icon-button" onClick={toggleTheme} aria-label="Switch colour theme">
          {theme === 'dark' ? '☀' : '☾'}
        </button>
        <button
          className="icon-button menu-button"
          onClick={() => setOpen(!open)}
          aria-label="Menu"
          aria-expanded={open}
        >
          ☰
        </button>
      </div>
    </header>
  )
}
