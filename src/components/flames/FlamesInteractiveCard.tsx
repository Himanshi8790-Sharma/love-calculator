'use client'

import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  Flame,
  Hash,
  Heart,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react'
import { type FormEvent, useEffect, useRef, useState } from 'react'
import { NameHistoryInput } from '@/components/ui/NameHistoryInput'
import { PRIMARY_BUTTON_CLASS } from '@/data/content'
import {
  FLAMES_LETTERS,
  FLAMES_OUTCOMES,
  FLAMES_SCORE_PERCENT,
  type FlamesResultDetails,
  type LetterChip,
  traceLetterCancellation,
} from '@/lib/flames'

const QUICK_SAMPLE_PAIRS: ReadonlyArray<{ first: string; second: string }> = [
  { first: 'Romeo', second: 'Juliet' },
  { first: 'Alex', second: 'Jamie' },
  { first: 'Prakrat', second: 'Himanshi' },
]

type FlamesInteractiveCardProps = {
  firstName: string
  secondName: string
  onFirstNameChange: (value: string) => void
  onSecondNameChange: (value: string) => void
  result: FlamesResultDetails | null
  validationError?: string | null
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  onReset: () => void
  nameHistory?: readonly string[]
  onClearHistory?: () => void
  variant?: 'card' | 'tab'
}

function LetterChipRow({
  label,
  chips,
}: {
  label: string
  chips: LetterChip[]
}) {
  return (
    <div className="min-w-0 rounded-xl border border-border-soft bg-surface-page p-3">
      <p className="truncate text-[11px] font-bold tracking-wide text-ink-muted uppercase">
        {label}
      </p>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {chips.map((chip, idx) => (
          <span
            key={`${chip.char}-${idx}`}
            className={`inline-flex size-7 items-center justify-center rounded-lg text-xs font-bold transition ${
              chip.cancelled
                ? 'border border-border-soft bg-white text-ink-muted/55 line-through'
                : 'bg-brand text-white shadow-xs'
            }`}
          >
            {chip.char}
          </span>
        ))}
      </div>
    </div>
  )
}

function FlamesBreakdownPanel({
  result,
  compact = false,
}: {
  result: FlamesResultDetails
  compact?: boolean
}) {
  const { chipsA, chipsB } = traceLetterCancellation(
    result.firstName,
    result.secondName,
  )

  return (
    <div className="min-w-0 space-y-3.5 rounded-2xl border border-border-soft bg-surface-input/65 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-brand uppercase">
          <Hash className="size-3.5 shrink-0" aria-hidden="true" />
          <span>Letter Cancellation &amp; Elimination</span>
        </p>
        <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-ink-muted ring-1 ring-border-soft">
          {result.remainingCount} left · {result.cancelledCount} canceled
        </span>
      </div>

      <div className={compact ? 'space-y-2.5' : 'grid gap-2.5 sm:grid-cols-2'}>
        <LetterChipRow label={result.firstName} chips={chipsA} />
        <LetterChipRow label={result.secondName} chips={chipsB} />
      </div>

      <div>
        <p className="mb-2 text-[11px] font-semibold text-ink-muted">
          Count step{' '}
          <span className="font-bold text-ink">
            {result.remainingCount > 0 ? result.remainingCount : 6}
          </span>{' '}
          circles through F-L-A-M-E-S until{' '}
          <span className="font-bold text-brand">
            {result.outcome.letter} ({result.outcome.title})
          </span>{' '}
          remains:
        </p>

        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
          {FLAMES_LETTERS.map((letter) => {
            const isWinner = letter === result.outcome.letter
            const elimStep = result.eliminationOrder.indexOf(letter) + 1
            return (
              <div
                key={letter}
                className={`flex flex-col items-center rounded-xl border px-1.5 py-2 text-center ${
                  isWinner
                    ? 'border-brand bg-surface-tint ring-2 ring-brand/15'
                    : 'border-border-soft bg-white opacity-75'
                }`}
              >
                <span
                  className={`text-lg font-extrabold leading-tight ${
                    isWinner ? 'text-brand' : 'text-ink-muted line-through'
                  }`}
                >
                  {letter}
                </span>
                <span className="mt-0.5 inline-flex items-center gap-0.5 text-[10px] font-semibold text-ink-muted">
                  {isWinner ? (
                    <>
                      <CheckCircle2
                        className="size-2.5 text-brand"
                        aria-hidden="true"
                      />
                      <span className="text-brand">Winner</span>
                    </>
                  ) : (
                    <>
                      <X className="size-2.5" aria-hidden="true" />
                      <span>#{elimStep}</span>
                    </>
                  )}
                </span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export function FlamesInteractiveCard({
  firstName,
  secondName,
  onFirstNameChange,
  onSecondNameChange,
  result,
  validationError,
  onSubmit,
  onReset,
  nameHistory = [],
  onClearHistory,
  variant = 'card',
}: FlamesInteractiveCardProps) {
  const [copied, setCopied] = useState(false)
  const [showTrace, setShowTrace] = useState(false)
  const [scoreFilled, setScoreFilled] = useState(false)
  const containerRef = useRef<HTMLDivElement | null>(null)
  const prevResultKeyRef = useRef<string | null>(null)

  useEffect(() => {
    if (!result) {
      setScoreFilled(false)
      setShowTrace(false)
      setCopied(false)
      prevResultKeyRef.current = null
      return
    }

    const key = `${result.firstName}::${result.secondName}`
    if (prevResultKeyRef.current !== key) {
      prevResultKeyRef.current = key
      setCopied(false)
      setScoreFilled(false)
      const frameId = requestAnimationFrame(() => setScoreFilled(true))

      const rect = containerRef.current?.getBoundingClientRect()
      if (rect && (rect.top < 72 || rect.top > window.innerHeight * 0.65)) {
        containerRef.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        })
      }

      return () => cancelAnimationFrame(frameId)
    }

    setScoreFilled(true)
  }, [result])

  async function handleCopy() {
    if (!result) return
    const summary = `${result.firstName} ♥ ${result.secondName} got "${result.outcome.letter} — ${result.outcome.title}" (${result.outcome.badge}${result.shipName ? `, Ship Name: ${result.shipName}` : ''}) on LoveMeter FLAMES Calculator!`
    try {
      await navigator.clipboard.writeText(summary)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Clipboard unavailable in restricted contexts
    }
  }

  function applySamplePair(first: string, second: string) {
    onFirstNameChange(first)
    onSecondNameChange(second)
  }

  // RESULT VIEW (Replaces input form in-place when submitted)
  if (result) {
    const scorePercent = FLAMES_SCORE_PERCENT[result.outcome.letter]

    const verdictHeroCard = (
      <div className="min-w-0 space-y-3.5">
        <div className="rounded-2xl border border-border-badge bg-surface-tint/90 p-5 text-center sm:p-6">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1 text-[11px] font-bold tracking-wider text-brand uppercase shadow-xs ring-1 ring-border-soft">
            <Sparkles className="size-3.5 shrink-0" aria-hidden="true" />
            <span>
              FLAMES · {result.outcome.letter} · {result.outcome.badge}
            </span>
          </span>

          <h3 className="mt-3 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            {result.outcome.title}
          </h3>

          <p className="mt-2 text-sm leading-6 text-ink-muted">
            <span className="font-semibold text-ink [overflow-wrap:anywhere]">
              {result.firstName}
            </span>{' '}
            &amp;{' '}
            <span className="font-semibold text-ink [overflow-wrap:anywhere]">
              {result.secondName}
            </span>{' '}
            — {result.outcome.summary}
          </p>

          {result.shipName && (
            <div className="mt-3.5 inline-flex max-w-full items-center gap-2 rounded-full border border-border-badge bg-white px-4 py-1.5 text-xs font-semibold text-ink shadow-xs sm:text-sm">
              <Heart
                className="size-3.5 shrink-0 fill-brand text-brand"
                aria-hidden="true"
              />
              <span>Ship Name:</span>
              <span className="truncate font-bold text-brand">
                {result.shipName}
              </span>
            </div>
          )}

          {/* Compatibility Score Bar */}
          <div className="mt-4 rounded-xl border border-border-soft bg-white p-3.5 text-left shadow-xs">
            <div className="flex items-center justify-between gap-2 text-xs font-semibold sm:text-sm">
              <span className="text-ink-muted">Compatibility Score</span>
              <span className="font-extrabold text-brand">{scorePercent}%</span>
            </div>
            <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-surface-tint">
              <div
                className="h-full rounded-full bg-gradient-to-r from-brand to-brand-hover transition-[width] duration-700 ease-out"
                style={{ width: scoreFilled ? `${scorePercent}%` : '0%' }}
              />
            </div>
          </div>

          {/* Vibe Traits */}
          <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2">
            {result.outcome.vibeTraits.map((trait) => (
              <span
                key={trait}
                className="rounded-full border border-border-soft bg-white px-3 py-1 text-xs font-semibold text-ink"
              >
                {trait}
              </span>
            ))}
            <span className="rounded-full border border-border-soft bg-white px-3 py-1 text-xs font-semibold text-ink-muted">
              {result.remainingCount} letters left
            </span>
          </div>
        </div>

        {/* Verdict Quote Box */}
        <div className="rounded-2xl border border-border-soft bg-surface-input/75 p-4 text-left">
          <p className="text-[11px] font-bold tracking-wider text-brand uppercase">
            Playful Verdict
          </p>
          <p className="mt-1 text-sm leading-relaxed text-ink-muted">
            &ldquo;{result.outcome.prediction}&rdquo;
          </p>
        </div>

        {variant === 'card' && (
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => setShowTrace((prev) => !prev)}
              aria-expanded={showTrace}
              className="flex min-h-10 w-full items-center justify-between gap-2 rounded-xl border border-border-soft bg-surface-page px-4 py-2 text-xs font-semibold text-ink transition hover:border-brand/35 hover:bg-surface-tint sm:text-sm"
            >
              <span className="inline-flex items-center gap-2">
                <Hash className="size-4 text-brand" aria-hidden="true" />
                <span>
                  {showTrace
                    ? 'Hide Letter Elimination Steps'
                    : 'View Letter Elimination Steps'}
                </span>
              </span>
              {showTrace ? (
                <ChevronUp className="size-4 text-ink-muted" aria-hidden="true" />
              ) : (
                <ChevronDown
                  className="size-4 text-ink-muted"
                  aria-hidden="true"
                />
              )}
            </button>

            {showTrace && <FlamesBreakdownPanel result={result} compact />}
          </div>
        )}

        {/* Action Buttons */}
        <div className="grid gap-2.5 sm:grid-cols-2">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border-soft bg-white px-4 py-2.5 text-sm font-semibold text-ink transition hover:border-brand/40 hover:bg-surface-tint"
          >
            {copied ? (
              <>
                <Check className="size-4 text-brand" aria-hidden="true" />
                <span>Result Copied!</span>
              </>
            ) : (
              <>
                <Copy className="size-4 text-brand" aria-hidden="true" />
                <span>Copy Result</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onReset}
            className={`${PRIMARY_BUTTON_CLASS} min-h-11 rounded-xl px-4 py-2.5 text-sm`}
          >
            <RotateCcw className="size-4 shrink-0" aria-hidden="true" />
            <span>Try New Names</span>
          </button>
        </div>
      </div>
    )

    return (
      <div
        ref={containerRef}
        aria-live="polite"
        className={
          variant === 'tab'
            ? 'min-w-0 scroll-mt-24 p-5 sm:p-8'
            : 'min-w-0 scroll-mt-24'
        }
      >
        {/* Top Control Bar with New Names Switch */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-border-soft pb-3.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-tint px-3 py-1 text-xs font-bold text-brand">
            <CheckCircle2 className="size-3.5 shrink-0" aria-hidden="true" />
            <span>FLAMES Result Ready</span>
          </span>

          <button
            type="button"
            onClick={onReset}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-border-soft bg-white px-3.5 py-1.5 text-xs font-semibold text-ink transition hover:border-brand/40 hover:bg-surface-tint"
          >
            <RotateCcw className="size-3.5 text-brand" aria-hidden="true" />
            <span>New Names</span>
          </button>
        </div>

        {variant === 'tab' ? (
          <div className="grid min-w-0 gap-5 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:items-start">
            {verdictHeroCard}
            <FlamesBreakdownPanel result={result} />
          </div>
        ) : (
          verdictHeroCard
        )}
      </div>
    )
  }

  // INPUT VIEW (Replaced completely when user submits names)
  const formContent = (
    <div className="min-w-0">
      <div className="flex items-start gap-3.5">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-surface-pill text-brand-icon">
          <Flame className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h2 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
            Enter Both Names
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            Type two names to run the classic FLAMES letter elimination right here.
          </p>
        </div>
      </div>

      <form onSubmit={onSubmit} className="mt-5 min-w-0 space-y-4">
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

        {/* Quick Sample Chips */}
        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
          <span className="mr-1 text-xs font-semibold text-ink-muted">Try:</span>
          {QUICK_SAMPLE_PAIRS.map((pair) => (
            <button
              key={`${pair.first}-${pair.second}`}
              type="button"
              onClick={() => applySamplePair(pair.first, pair.second)}
              className="rounded-full border border-border-soft bg-surface-tint px-2.5 py-1 text-xs font-semibold text-brand transition hover:border-brand/40 hover:bg-surface-badge"
            >
              {pair.first} &amp; {pair.second}
            </button>
          ))}
        </div>

        {validationError && (
          <p role="alert" className="text-sm font-medium text-brand">
            {validationError}
          </p>
        )}

        <button
          type="submit"
          className={`${PRIMARY_BUTTON_CLASS} mt-1 w-full rounded-xl px-4 py-3.5 text-center text-sm sm:px-6 sm:text-base`}
        >
          <Flame className="size-5 shrink-0" aria-hidden="true" />
          <span>Calculate FLAMES Match</span>
          <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
        </button>
      </form>

      <p className="mt-5 border-t border-border-soft pt-4 text-xs text-ink-muted sm:text-sm">
        ♡ Classic FLAMES game, calculated instantly inside this tab.
      </p>
    </div>
  )

  if (variant === 'card') {
    return (
      <div ref={containerRef} className="min-w-0 scroll-mt-24">
        {formContent}
      </div>
    )
  }

  // Wide tab layout before submit: inputs on left, 6-letter FLAMES legend on right
  return (
    <div
      ref={containerRef}
      className="grid min-w-0 scroll-mt-24 divide-y divide-border-soft lg:grid-cols-2 lg:divide-x lg:divide-y-0"
    >
      <div className="min-w-0 p-5 sm:p-8">{formContent}</div>

      <div className="flex min-w-0 flex-col justify-center bg-surface-input/50 p-5 sm:p-8">
        <div className="rounded-2xl border border-border-soft bg-white p-5 shadow-xs sm:p-6">
          <p className="text-xs font-bold tracking-wider text-brand uppercase">
            6 Classic Outcomes
          </p>
          <h3 className="mt-1 text-lg font-bold text-ink">
            What FLAMES Reveals
          </h3>
          <p className="mt-1 text-xs leading-5 text-ink-muted sm:text-sm">
            Matching letters in both names cancel out, and the remaining count selects one relationship destiny:
          </p>

          <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {FLAMES_LETTERS.map((letter) => {
              const info = FLAMES_OUTCOMES[letter]
              return (
                <div
                  key={letter}
                  className="rounded-xl border border-border-soft bg-surface-page px-3 py-2.5 text-center"
                >
                  <span className="text-lg font-extrabold text-brand">
                    {letter}
                  </span>
                  <p className="text-xs font-bold text-ink">{info.title}</p>
                  <p className="truncate text-[11px] text-ink-muted">
                    {info.badge}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
