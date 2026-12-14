'use client'

import { ArrowDown, ArrowLeft, Flame } from 'lucide-react'
import Link from 'next/link'
import type { FormEvent } from 'react'
import { NameHistoryInput } from '@/components/ui/NameHistoryInput'
import { CONTAINER_CLASS, PRIMARY_BUTTON_CLASS } from '@/data/content'
import type { FlamesResultDetails } from '@/lib/flames'

type FlamesHeroCalculatorSectionProps = {
  firstName: string
  secondName: string
  onFirstNameChange: (value: string) => void
  onSecondNameChange: (value: string) => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  nameHistory?: readonly string[]
  onClearHistory?: () => void
  result: FlamesResultDetails | null
}

/** Fold 1 hero and main FLAMES Calculator form. */
export function FlamesHeroCalculatorSection({
  firstName,
  secondName,
  onFirstNameChange,
  onSecondNameChange,
  onSubmit,
  nameHistory = [],
  onClearHistory,
  result,
}: FlamesHeroCalculatorSectionProps) {
  return (
    <section
      id="flames-calculator"
      className="overflow-hidden border-b border-border-hero bg-[radial-gradient(ellipse_at_85%_20%,#f9dce7,transparent_58%),linear-gradient(125deg,#fff8f7,#fff0f4)]"
    >
      <div className={`${CONTAINER_CLASS} py-12 sm:py-16 lg:py-20`}>
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.02fr)] lg:items-center lg:gap-12">
          <div className="min-w-0">
            <span className="inline-flex max-w-full items-center gap-2 rounded-full border border-border-badge bg-white/80 px-4 py-1.5 text-xs font-bold tracking-wide text-brand uppercase sm:text-sm">
              <Flame className="size-4 shrink-0" aria-hidden="true" />
              <span>Classic FLAMES Love Calculator</span>
            </span>

            <h1 className="mt-4 break-words text-3xl font-extrabold leading-tight tracking-[-0.025em] text-ink sm:text-4xl lg:text-[2.75rem]">
              {result ? (
                <>
                  <span className="whitespace-pre-wrap [overflow-wrap:anywhere]">
                    {result.firstName}
                  </span>{' '}
                  <span className="inline-flex align-middle text-brand" aria-hidden="true">
                    <Flame className="size-7 sm:size-8" />
                  </span>{' '}
                  <span className="whitespace-pre-wrap [overflow-wrap:anywhere]">
                    {result.secondName}
                  </span>
                </>
              ) : (
                <>
                  FLAMES{' '}
                  <em className="font-semibold italic text-brand-accent">Love Calculator</em>
                </>
              )}
            </h1>

            <p className="mt-4 max-w-[54ch] text-base leading-relaxed text-ink-muted">
              Friends, Lovers, Affection, Marriage, Enemies or Siblings. Just put in two names and
              watch the letters disappear, leaving you with your classic FLAMES result. A fun name
              love game for crushes, couples and friends.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a
                href="#flames-result"
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border-soft bg-surface-card px-5 text-sm font-semibold text-ink transition hover:border-brand/40 hover:bg-surface-tint"
              >
                <span>{result ? 'Jump to Result' : 'See Sample Result'}</span>
                <ArrowDown className="size-4 text-brand" aria-hidden="true" />
              </a>

              {/* <Link
                href="/"
                className="inline-flex min-h-11 items-center gap-2 px-3 text-sm font-semibold text-brand transition hover:underline"
              >
                <ArrowLeft className="size-4 shrink-0" aria-hidden="true" />
                <span>Back to Love Calculator</span>
              </Link> */}
            </div>
          </div>

          <div className="min-w-0 rounded-[24px] border border-white bg-surface-card p-6 shadow-calculator sm:rounded-[30px] sm:p-8">
            <h2 className="text-xl font-bold text-ink sm:text-2xl">Enter Both Names</h2>
            <p className="mt-1 text-sm text-ink-muted">
              Type two names to run the classic FLAMES letter elimination.
            </p>

            <form onSubmit={onSubmit} className="mt-5 space-y-4">
              <label className="block min-w-0 text-sm font-semibold text-ink">
                Your Name
                <div className="mt-1.5">
                  <NameHistoryInput
                    required
                    pattern=".*\S.*"
                    maxLength={60}
                    value={firstName}
                    onChange={onFirstNameChange}
                    history={nameHistory}
                    onClearHistory={onClearHistory}
                    placeholder="e.g. Alex"
                    className="block w-full min-w-0 rounded-xl border border-border-input bg-surface-input px-4 py-3.5 text-base font-normal text-ink placeholder:text-ink-placeholder transition focus:border-brand focus:bg-white focus:outline-none"
                  />
                </div>
              </label>

              <label className="block min-w-0 text-sm font-semibold text-ink">
                Partner Name
                <div className="mt-1.5">
                  <NameHistoryInput
                    required
                    pattern=".*\S.*"
                    maxLength={60}
                    value={secondName}
                    onChange={onSecondNameChange}
                    history={nameHistory}
                    onClearHistory={onClearHistory}
                    placeholder="e.g. Jamie"
                    className="block w-full min-w-0 rounded-xl border border-border-input bg-surface-input px-4 py-3.5 text-base font-normal text-ink placeholder:text-ink-placeholder transition focus:border-brand focus:bg-white focus:outline-none"
                  />
                </div>
              </label>

              <button
                type="submit"
                className={`${PRIMARY_BUTTON_CLASS} w-full rounded-xl px-4 py-3.5 text-center text-sm sm:px-6 sm:text-base`}
              >
                <Flame className="size-5 shrink-0" aria-hidden="true" />
                <span>Calculate FLAMES Result</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  )
}
