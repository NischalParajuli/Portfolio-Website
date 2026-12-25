import { useState, type FormEvent } from 'react'
import { sendMessage } from '../api'
import type { Profile } from '../types'

type Status = { state: 'idle' | 'sending' | 'sent' | 'failed'; text: string }

export default function Contact({ profile }: { profile: Profile | null }) {
  const [status, setStatus] = useState<Status>({ state: 'idle', text: '' })

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const field = (name: string) => String(data.get(name) ?? '')
    setStatus({ state: 'sending', text: '' })
    try {
      await sendMessage({
        name: field('name'),
        email: field('email'),
        subject: field('subject').trim() || null,
        message: field('message'),
        website: field('website'),
      })
      form.reset()
      setStatus({ state: 'sent', text: 'Thanks, your message was sent.' })
    } catch (error) {
      setStatus({
        state: 'failed',
        // fetch throws TypeError when the server cannot be reached.
        text: error instanceof Error && !(error instanceof TypeError)
          ? error.message
          : 'Could not reach the server.',
      })
    }
  }

  return (
    <section id="contact" className="container section">
      <h2>Contact</h2>
      <div className="contact">
        <div>
          <p className="lead">Have a project or a role in mind? Send me a message.</p>
          {profile?.email && <p><a href={`mailto:${profile.email}`}>{profile.email}</a></p>}
          {profile?.phone && <p><a href={`tel:${profile.phone}`}>{profile.phone}</a></p>}
        </div>
        <form onSubmit={submit}>
          <label>Name<input name="name" required maxLength={120} autoComplete="name" /></label>
          <label>Email<input name="email" type="email" required autoComplete="email" /></label>
          <label>Subject (optional)<input name="subject" maxLength={200} /></label>
          <label>Message<textarea name="message" rows={5} required minLength={10} maxLength={5000} /></label>
          {/* Honeypot: hidden from people, filled in by spam bots. */}
          <input name="website" hidden tabIndex={-1} autoComplete="off" />
          <button className="button" disabled={status.state === 'sending'}>
            {status.state === 'sending' ? 'Sending…' : 'Send message'}
          </button>
          <p role="status" className={status.state === 'failed' ? 'error' : 'accent'}>{status.text}</p>
        </form>
      </div>
    </section>
  )
}
