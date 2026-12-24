import type { Profile } from '../types'
import PixelSprite from './PixelSprite'

export default function Hero({ profile }: { profile: Profile | null }) {
  if (!profile)
    return (
      <section id="home" className="container hero">
        <div>
          <h1>Your name here</h1>
          <p className="lead">Add your profile through the API to fill this page.</p>
        </div>
      </section>
    )

  const socials = [
    ['GitHub', profile.github_url],
    ['LinkedIn', profile.linkedin_url],
    ['Website', profile.website_url],
  ].filter((social): social is [string, string] => Boolean(social[1]))

  return (
    <section id="home" className="container hero">
      <div>
        {profile.location && <p className="eyebrow">{profile.location}</p>}
        <h1>Hi, I'm <span className="accent">{profile.full_name}</span></h1>
        <p className="headline">{profile.headline}</p>
        <div className="actions">
          <a className="button" href="#contact">Get in touch</a>
          {profile.resume_url && (
            <a className="button outline" href={profile.resume_url} target="_blank" rel="noreferrer">
              Resume
            </a>
          )}
        </div>
        <div className="socials">
          {socials.map(([label, url]) => (
            <a key={label} href={url} target="_blank" rel="noreferrer">{label}</a>
          ))}
        </div>
      </div>
      {profile.avatar_url ? (
        <img className="avatar" src={profile.avatar_url} alt={profile.full_name} />
      ) : (
        <PixelSprite />
      )}
    </section>
  )
}
