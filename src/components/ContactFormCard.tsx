'use client'

import { CheckCircle2, Mail, Send } from 'lucide-react'
import { type FormEvent, useState } from 'react'
import { PRIMARY_BUTTON_CLASS } from '@/data/content'

export function ContactFormCard() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [sent, setSent] = useState(false)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!name.trim() || !email.trim() || !message.trim()) return
    setSent(true)
    setName('')
    setEmail('')
    setMessage('')
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-start gap-3 rounded-2xl border border-border-soft bg-surface-tint p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3 min-w-0">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white text-brand">
            <Mail className="size-5" />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-bold tracking-wider text-brand uppercase">
              Direct Email
            </p>
            <a
              href="mailto:hello@lovecalculatorname.com.co"
              className="text-sm font-semibold text-ink underline [overflow-wrap:anywhere] hover:text-brand sm:text-base"
            >
              hello@lovecalculatorname.com.co
            </a>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block min-w-0 text-sm font-semibold text-ink">
            Your Name
            <input
              required
              pattern=".*\S.*"
              maxLength={60}
              value={name}
              onChange={(event) => {
                setName(event.target.value)
                setSent(false)
              }}
              placeholder="e.g. Alex"
              className="mt-1.5 block w-full min-w-0 rounded-xl border border-border-input bg-surface-input px-4 py-3 text-base font-normal text-ink placeholder:text-ink-placeholder transition focus:border-brand focus:bg-white focus:outline-none"
            />
          </label>

          <label className="block min-w-0 text-sm font-semibold text-ink">
            Email Address
            <input
              required
              type="email"
              maxLength={100}
              value={email}
              onChange={(event) => {
                setEmail(event.target.value)
                setSent(false)
              }}
              placeholder="you@example.com"
              className="mt-1.5 block w-full min-w-0 rounded-xl border border-border-input bg-surface-input px-4 py-3 text-base font-normal text-ink placeholder:text-ink-placeholder transition focus:border-brand focus:bg-white focus:outline-none"
            />
          </label>
        </div>

        <label className="block min-w-0 text-sm font-semibold text-ink">
          Message
          <textarea
            required
            rows={4}
            maxLength={1000}
            value={message}
            onChange={(event) => {
              setMessage(event.target.value)
              setSent(false)
            }}
            placeholder="Share your feedback or question..."
            className="mt-1.5 block w-full min-w-0 rounded-xl border border-border-input bg-surface-input px-4 py-3 text-base font-normal text-ink placeholder:text-ink-placeholder transition focus:border-brand focus:bg-white focus:outline-none"
          />
        </label>

        <button
          type="submit"
          className={`${PRIMARY_BUTTON_CLASS} w-full rounded-xl px-4 py-3.5 text-sm sm:px-6 sm:text-base`}
        >
          <Send className="size-4 shrink-0" />
          <span>Send Message</span>
        </button>
      </form>

      {sent && (
        <div
          aria-live="polite"
          className="flex items-center justify-center gap-2 rounded-2xl border border-border-soft bg-surface-tint p-4 text-center text-sm font-semibold text-brand"
        >
          <CheckCircle2 className="size-5 shrink-0" />
          <span>
            Thanks for reaching out! You can also email us anytime at{' '}
            hello@lovecalculatorname.com.co.
          </span>
        </div>
      )}
    </div>
  )
}
