import { ArrowLeft, Calendar, Mail } from 'lucide-react'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { CONTAINER_CLASS } from '@/data/content'

export type LegalSectionItem = {
  heading: string
  paragraphs: readonly string[]
  bullets?: readonly string[]
}

type InfoPageShellProps = {
  tag: string
  title: string
  subtitle: string
  lastUpdated?: string
  children: ReactNode
}

/** Clean, simple company-style document layout for legal and policy pages. */
export function InfoPageShell({
  tag,
  title,
  subtitle,
  lastUpdated = 'December 12, 2026',
  children,
}: InfoPageShellProps) {
  return (
    <>
      <section className="border-b border-border-hero bg-surface-soft/50 py-10 sm:py-14">
        <div className={`${CONTAINER_CLASS} mx-auto max-w-4xl`}>
          <p className="text-xs font-bold tracking-[0.14em] text-brand uppercase">{tag}</p>
          <h1 className="mt-2.5 break-words text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            {title}
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-7 text-ink-muted">{subtitle}</p>

          <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-border-soft bg-surface-card px-3.5 py-1.5 text-xs font-semibold text-ink-muted sm:text-sm">
            <Calendar className="size-4 text-brand" aria-hidden="true" />
            <span>Last Updated: {lastUpdated}</span>
          </div>
        </div>
      </section>

      <section className="bg-surface-page py-10 sm:py-14">
        <div className={`${CONTAINER_CLASS} mx-auto max-w-4xl`}>
          <div className="rounded-2xl border border-border-soft bg-surface-card p-6 shadow-sm sm:p-10">
            {children}

            <div className="mt-10 flex flex-col gap-4 border-t border-border-soft pt-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2.5 text-sm text-ink-muted">
                <Mail className="size-4 shrink-0 text-brand" aria-hidden="true" />
                <span>
                  Questions?{' '}
                  <Link href="/contact-us/" className="font-semibold text-brand hover:underline">
                    Contact Us
                  </Link>
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-ink-muted sm:text-sm">
                <Link href="/privacy-policy/" className="hover:text-brand">
                  Privacy Policy
                </Link>
                <Link href="/terms-and-conditions/" className="hover:text-brand">
                  Terms &amp; Conditions
                </Link>
                <Link href="/disclaimer/" className="hover:text-brand">
                  Disclaimer
                </Link>
              </div>
            </div>

            {/* <div className="mt-6">
              <Link
                href="/"
                className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-brand transition hover:underline"
              >
                <ArrowLeft className="size-4 shrink-0" aria-hidden="true" />
                <span>Back to Love Calculator</span>
              </Link>
            </div> */}
          </div>
        </div>
      </section>
    </>
  )
}

/** Reusable renderer for structured numbered legal sections and bullet lists. */
export function LegalDocumentBody({ sections }: { sections: readonly LegalSectionItem[] }) {
  return (
    <div className="space-y-8 divide-y divide-border-soft/70">
      {sections.map(({ heading, paragraphs, bullets }) => (
        <section key={heading} className="pt-7 first:pt-0">
          <h2 className="text-lg font-bold text-ink sm:text-xl">{heading}</h2>
          <div className="mt-3 space-y-3 text-sm leading-7 text-ink-muted sm:text-[0.96875rem]">
            {paragraphs.map((text, idx) => (
              <p key={idx}>{text}</p>
            ))}
          </div>
          {bullets && bullets.length > 0 && (
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-7 text-ink-muted sm:text-[0.96875rem]">
              {bullets.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          )}
        </section>
      ))}
    </div>
  )
}
