'use client'

import { CheckCircle2, Send } from 'lucide-react'
import { type FormEvent, useState } from 'react'
import { PRIMARY_BUTTON_CLASS } from '@/data/content'

const TOPIC_OPTIONS = [
  'General Question',
  'Feedback & Ideas',
  'Bug Report',
  'Feature Request',
  'Other',
] as const

export function ContactFormCard() {
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [topic, setTopic] = useState<(typeof TOPIC_OPTIONS)[number]>('General Question')
  const [message, setMessage] = useState('')
  const [sent, setSent] = useState(false)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!firstName.trim() || !lastName.trim() || !email.trim() || !message.trim()) return
    setSent(true)
    setFirstName('')
    setLastName('')
    setEmail('')
    setTopic('General Question')
    setMessage('')
  }

  return (
    <div className="min-w-0 space-y-5">
      <div>
        <h2 className="text-2xl font-bold text-ink">Send Us a Message</h2>
        <p className="mt-1 text-sm text-ink-muted">
          Fill out the form and we&apos;ll be happy to help.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block min-w-0 text-sm font-semibold text-ink">
            First Name <span className="text-brand">*</span>
            <input
              required
              pattern=".*\S.*"
              maxLength={60}
              value={firstName}
              onChange={(event) => {
                setFirstName(event.target.value)
                setSent(false)
              }}
              placeholder="Enter first name"
              className="mt-1.5 block w-full min-w-0 rounded-xl border border-border-input bg-surface-input px-4 py-3 text-base font-normal text-ink placeholder:text-ink-placeholder transition focus:border-brand focus:bg-white focus:outline-none"
            />
          </label>

          <label className="block min-w-0 text-sm font-semibold text-ink">
            Last Name <span className="text-brand">*</span>
            <input
              required
              pattern=".*\S.*"
              maxLength={60}
              value={lastName}
              onChange={(event) => {
                setLastName(event.target.value)
                setSent(false)
              }}
              placeholder="Enter last name"
              className="mt-1.5 block w-full min-w-0 rounded-xl border border-border-input bg-surface-input px-4 py-3 text-base font-normal text-ink placeholder:text-ink-placeholder transition focus:border-brand focus:bg-white focus:outline-none"
            />
          </label>
        </div>

        <label className="block min-w-0 text-sm font-semibold text-ink">
          Email Address <span className="text-brand">*</span>
          <input
            required
            type="email"
            maxLength={100}
            value={email}
            onChange={(event) => {
              setEmail(event.target.value)
              setSent(false)
            }}
            placeholder="Enter your email address"
            className="mt-1.5 block w-full min-w-0 rounded-xl border border-border-input bg-surface-input px-4 py-3 text-base font-normal text-ink placeholder:text-ink-placeholder transition focus:border-brand focus:bg-white focus:outline-none"
          />
        </label>

        <label className="block min-w-0 text-sm font-semibold text-ink">
          What Can We Help You With?
          <select
            value={topic}
            onChange={(event) => {
              setTopic(event.target.value as (typeof TOPIC_OPTIONS)[number])
              setSent(false)
            }}
            className="mt-1.5 block w-full min-w-0 rounded-xl border border-border-input bg-surface-input px-4 py-3 text-base font-normal text-ink transition focus:border-brand focus:bg-white focus:outline-none"
          >
            {TOPIC_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>

        <label className="block min-w-0 text-sm font-semibold text-ink">
          Your Message <span className="text-brand">*</span>
          <textarea
            required
            rows={4}
            maxLength={1000}
            value={message}
            onChange={(event) => {
              setMessage(event.target.value)
              setSent(false)
            }}
            placeholder="Tell us how we can help you..."
            className="mt-1.5 block w-full min-w-0 rounded-xl border border-border-input bg-surface-input px-4 py-3 text-base font-normal text-ink placeholder:text-ink-placeholder transition focus:border-brand focus:bg-white focus:outline-none"
          />
        </label>

        <button
          type="submit"
          className={`${PRIMARY_BUTTON_CLASS} w-full rounded-xl px-4 py-3.5 text-sm sm:px-6 sm:text-base`}
        >
          <Send className="size-4 shrink-0" aria-hidden="true" />
          <span>Send Message →</span>
        </button>
      </form>

      {sent && (
        <div
          aria-live="polite"
          className="flex items-center justify-center gap-2 rounded-2xl border border-border-soft bg-surface-tint p-4 text-center text-sm font-semibold text-brand"
        >
          <CheckCircle2 className="size-5 shrink-0" aria-hidden="true" />
          <span>
            Thanks for reaching out! You can also email us anytime at{' '}
            hello@lovecalculatorname.com.co.
          </span>
        </div>
      )}
    </div>
  )
}
