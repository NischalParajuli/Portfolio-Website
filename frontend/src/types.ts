// Mirrors the response models in ../../app/schemas.py
export interface Profile {
  id: number
  full_name: string
  headline: string
  summary: string
  email: string | null
  phone: string | null
  location: string | null
  avatar_url: string | null
  resume_url: string | null
  github_url: string | null
  linkedin_url: string | null
  website_url: string | null
  highlights: string[]
}

export interface Experience {
  id: number
  company: string
  role: string
  location: string | null
  start_date: string
  end_date: string | null
  highlights: string[]
  tech_stack: string[]
}

export interface Education {
  id: number
  institution: string
  degree: string
  field_of_study: string | null
  start_date: string
  end_date: string | null
  grade: string | null
  description: string
}

export interface Skill {
  id: number
  name: string
  category: string
}

export interface Project {
  id: number
  slug: string
  title: string
  summary: string
  description: string
  tech_stack: string[]
  repo_url: string | null
  live_url: string | null
  image_url: string | null
  featured: boolean
}

export interface Certification {
  id: number
  name: string
  issuer: string
  description: string
  issued_date: string | null
  credential_url: string | null
}

export interface Portfolio {
  profile: Profile | null
  experiences: Experience[]
  education: Education[]
  skills: Skill[]
  projects: Project[]
  certifications: Certification[]
}

export interface ContactMessage {
  name: string
  email: string
  subject: string | null
  message: string
  website: string
}
