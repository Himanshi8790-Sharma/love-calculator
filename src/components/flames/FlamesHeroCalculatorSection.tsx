'use client'

import { ArrowDown, Flame } from 'lucide-react'
import type { FormEvent } from 'react'
import { FlamesInteractiveCard } from '@/components/flames/FlamesInteractiveCard'
import { CONTAINER_CLASS } from '@/data/content'
import {
  FLAMES_LETTERS,
  FLAMES_OUTCOMES,
  type FlamesResultDetails,
} from '@/lib/flames'

type FlamesHeroCalculatorSectionProps = {
  firstName: string
  secondName: string
  onFirstNameChange: (value: string) => void
  onSecondNameChange: (value: string) => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  onReset: () => void
  validationError?: string | null
  nameHistory?: readonly string[]
  onClearHistory?: () => void
  result: FlamesResultDetails | null
}

/** Fold 1 hero and main in-place FLAMES Calculator box. */
export function FlamesHeroCalculatorSection({
  firstName,
  secondName,
  onFirstNameChange,
  onSecondNameChange,
  onSubmit,
  onReset,
  validationError,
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
              watch the letters disappear, leaving you with your classic FLAMES result right inside
              the calculator card.
            </p>

            <div className="mt-5 grid grid-cols-3 gap-2 sm:grid-cols-6">
              {FLAMES_LETTERS.map((letter) => {
                const outcome = FLAMES_OUTCOMES[letter]
                const isActive = result?.outcome.letter === letter
                return (
                  <div
                    key={letter}
                    className={`rounded-xl border px-2 py-2.5 text-center transition ${
                      isActive
                        ? 'border-brand bg-brand text-white shadow-sm'
                        : 'border-border-soft bg-white/85 text-ink'
                    }`}
                  >
                    <span
                      className={`text-base font-extrabold ${
                        isActive ? 'text-white' : 'text-brand'
                      }`}
                    >
                      {letter}
                    </span>
                    <p
                      className={`mt-0.5 truncate text-[11px] font-semibold ${
                        isActive ? 'text-white/95' : 'text-ink-muted'
                      }`}
                    >
                      {outcome.title}
                    </p>
                  </div>
                )
              })}
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a
                href={result ? '#flames-example' : '#flames-result'}
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border-soft bg-surface-card px-5 text-sm font-semibold text-ink transition hover:border-brand/40 hover:bg-surface-tint"
              >
                <span>{result ? 'See Step-by-Step Math' : 'See Sample Result'}</span>
                <ArrowDown className="size-4 text-brand" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="min-w-0 rounded-[24px] border border-white bg-surface-card p-6 shadow-calculator sm:rounded-[30px] sm:p-8">
            <FlamesInteractiveCard
              variant="card"
              firstName={firstName}
              secondName={secondName}
              onFirstNameChange={onFirstNameChange}
              onSecondNameChange={onSecondNameChange}
              result={result}
              validationError={validationError}
              onSubmit={onSubmit}
              onReset={onReset}
              nameHistory={nameHistory}
              onClearHistory={onClearHistory}
            />
          </div>
        </div>
      </div>
    </section>
  )
}
