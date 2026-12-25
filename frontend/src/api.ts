import type { ContactMessage, Portfolio } from './types'

const BASE = `${(import.meta.env.VITE_API_URL || '').replace(/\/$/, '')}/api/v1`

export async function getPortfolio(): Promise<Portfolio> {
  const res = await fetch(`${BASE}/portfolio`)
  if (!res.ok) throw new Error(`Request failed (${res.status})`)
  return res.json()
}

export async function sendMessage(payload: ContactMessage): Promise<void> {
  const res = await fetch(`${BASE}/contact`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  if (res.ok) return
  if (res.status === 429) throw new Error('Too many messages were sent recently. Please try again later.')
  if (res.status === 422) throw new Error('Please check your email address and message.')
  throw new Error('The message could not be sent. Please try again later.')
}
