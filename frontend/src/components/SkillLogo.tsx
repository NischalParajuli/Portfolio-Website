import {
  siBootstrap, siCelery, siCss, siDjango, siDocker, siFastapi, siGit, siGithub, siHtml5,
  siJsonwebtokens, siMysql, siPostgresql, siPydantic, siPython, siRedis, siSqlalchemy,
  siSqlite, siSwagger, siUv, type SimpleIcon,
} from 'simple-icons'

// Keyed by skill name without any "(learning)" note. Skills not listed here have no logo.
const LOGOS: Record<string, SimpleIcon> = {
  python: siPython,
  django: siDjango,
  'django rest framework': siDjango,
  fastapi: siFastapi,
  pydantic: siPydantic,
  sqlalchemy: siSqlalchemy,
  postgresql: siPostgresql,
  mysql: siMysql,
  sqlite: siSqlite,
  celery: siCelery,
  redis: siRedis,
  'jwt authentication': siJsonwebtokens,
  git: siGit,
  github: siGithub,
  'swagger/openapi': siSwagger,
  docker: siDocker,
  uv: siUv,
  html: siHtml5,
  css: siCss,
  bootstrap: siBootstrap,
}

// Very dark or very light brand colours would vanish on one of the themes.
function visibleColor(hex: string) {
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16))
  const brightness = (0.299 * r + 0.587 * g + 0.114 * b) / 255
  return brightness > 0.3 && brightness < 0.7 ? `color-mix(in srgb, #${hex} 70%, var(--text))` : 'currentColor'
}

export default function SkillLogo({ name }: { name: string }) {
  const icon = LOGOS[name.replace(/\s*\(.*\)$/, '').toLowerCase()]
  if (!icon) return null
  return (
    <svg className="logo" viewBox="0 0 24 24" style={{ fill: visibleColor(icon.hex) }} aria-hidden="true">
      <path d={icon.path} />
    </svg>
  )
}
