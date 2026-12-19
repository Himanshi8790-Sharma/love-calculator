'use client'

import { ArrowRight, CheckCircle2, Flame, Hash, Heart, Sparkles } from 'lucide-react'
import Link from 'next/link'
import { type FormEvent, useEffect, useRef, useState } from 'react'
import { HeartSurprise } from '@/components/ui/HeartSurprise'
import { NameHistoryInput } from '@/components/ui/NameHistoryInput'
import { PRIMARY_BUTTON_CLASS } from '@/data/content'
import { saveFlamesSession } from '@/lib/calculatorSession'
import { type FlamesResultDetails, calculateFlamesResult } from '@/lib/flames'
import { useNameHistory } from '@/lib/useNameHistory'

export function FlamesCalculatorTab() {
  const [firstName, setFirstName] = useState('')
  const [secondName, setSecondName] = useState('')
  const [validationError, setValidationError] = useState<string | null>(null)
  const [submittedPair, setSubmittedPair] = useState<{
    firstName: string
    secondName: string
  } | null>(null)
  const [surpriseId, setSurpriseId] = useState(0)
  const { history, saveNames, clearHistory } = useNameHistory()
  const resultRef = useRef<HTMLDivElement | null>(null)
  const shouldScrollRef = useRef(false)

  useEffect(() => {
    if (submittedPair && shouldScrollRef.current) {
      shouldScrollRef.current = false
      resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }, [submittedPair])

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const trimmedFirst = firstName.trim().replace(/\s+/g, ' ')
    const trimmedSecond = secondName.trim().replace(/\s+/g, ' ')

    if (!trimmedFirst || !trimmedSecond) {
      setValidationError('Please enter both names to calculate your FLAMES result.')
      return
    }

    setValidationError(null)
    saveNames(trimmedFirst, trimmedSecond)
    shouldScrollRef.current = true
    const nextPair = { firstName: trimmedFirst, secondName: trimmedSecond }
    setSubmittedPair(nextPair)
    saveFlamesSession({ ...nextPair, hasResult: true })
  }

  const previewResult: FlamesResultDetails | null = submittedPair
    ? calculateFlamesResult(submittedPair.firstName, submittedPair.secondName)
    : null

  const fullResultHref = submittedPair ? '/flames-calculator/' : null

  return (
    <div className="grid min-w-0 divide-y divide-border-soft lg:grid-cols-2 lg:divide-x lg:divide-y-0">
      {surpriseId > 0 && <HeartSurprise key={surpriseId} trigger={surpriseId} />}
      {/* Left Pane: FLAMES Inputs & Calculate Button */}
      <div className="flex min-w-0 flex-col justify-between p-5 sm:p-8">
        <div>
          <div className="flex items-start gap-3.5">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-surface-pill text-brand-icon">
              <Flame className="size-5" />
            </span>
            <div className="min-w-0">
              <h2 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
                FLAMES Calculator
              </h2>
              <p className="mt-1 text-sm text-ink-muted">
                Friends, Lovers, Affection, Marriage, Enemies, or Siblings—explore the classic
                name game.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 min-w-0 space-y-4">
            <label className="block min-w-0 text-sm font-semibold text-ink">
              Your Name
              <div className="mt-1.5">
                <NameHistoryInput
                  required
                  pattern=".*\S.*"
                  maxLength={60}
                  value={firstName}
                  onChange={(value) => {
                    setFirstName(value)
                    if (validationError) setValidationError(null)
                    if (submittedPair) setSubmittedPair(null)
                  }}
                  history={history}
                  onClearHistory={clearHistory}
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
                  onChange={(value) => {
                    setSecondName(value)
                    if (validationError) setValidationError(null)
                    if (submittedPair) setSubmittedPair(null)
                  }}
                  history={history}
                  onClearHistory={clearHistory}
                  placeholder="e.g. Jamie"
                  className="block w-full min-w-0 rounded-xl border border-border-input bg-surface-input px-4 py-3.5 text-base font-normal text-ink placeholder:text-ink-placeholder transition focus:border-brand focus:bg-white focus:outline-none"
                />
              </div>
            </label>

            {validationError && (
              <p role="alert" className="text-sm font-medium text-brand">
                {validationError}
              </p>
            )}

            <button
              type="submit"
              onClick={() => setSurpriseId((current) => current + 1)}
              className={`${PRIMARY_BUTTON_CLASS} mt-2 w-full rounded-xl px-4 py-3.5 text-center text-sm sm:px-6 sm:text-base`}
            >
              <Flame className="size-5 shrink-0" />
              <span>Calculate FLAMES Match</span>
              <ArrowRight className="size-4 shrink-0" />
            </button>
          </form>
        </div>

        <p className="mt-6 border-t border-border-soft pt-4 text-xs text-ink-muted sm:text-sm">
          ♡ Classic FLAMES game, made purely for lighthearted fun.
        </p>
      </div>

      {/* Right Pane: Empty before submit, FLAMES Result preview after submit */}
      <div
        ref={resultRef}
        id="flames-tab-result"
        aria-live="polite"
        className="flex min-w-0 scroll-mt-24 flex-col justify-center bg-surface-input/50 p-5 sm:p-8"
      >
        {previewResult && fullResultHref ? (
          <div className="min-w-0 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border-soft bg-surface-tint px-4 py-2.5">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-brand sm:text-sm">
                <CheckCircle2 className="size-4 shrink-0" />
                <span>FLAMES Match Ready!</span>
              </span>
              <span className="max-w-full truncate rounded-full bg-white px-3 py-0.5 text-xs font-semibold text-ink">
                {previewResult.firstName} &amp; {previewResult.secondName}
              </span>
            </div>

            <div className="rounded-2xl border border-border-soft bg-white p-4 shadow-sm sm:p-5">
              <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-center">
                <div className="flex shrink-0 flex-col items-center justify-center rounded-2xl border border-border-soft bg-surface-tint px-5 py-3 text-center">
                  <span className="text-4xl font-bold leading-none text-brand">
                    {previewResult.outcome.letter}
                  </span>
                  <span className="mt-1.5 text-[11px] font-bold tracking-wider text-ink uppercase">
                    {previewResult.outcome.title}
                  </span>
                </div>

                <div className="min-w-0 flex-1 text-center sm:text-left">
                  <p className="text-xs font-bold tracking-wider text-brand uppercase">
                    {previewResult.outcome.badge}
                  </p>
                  <p className="mt-1 text-xs leading-5 text-ink-muted sm:text-sm sm:leading-6">
                    {previewResult.outcome.summary}
                  </p>
                </div>
              </div>

              {/* Letter Count & Playful Vibe side by side */}
              <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                <div className="min-w-0 rounded-xl border border-border-soft bg-surface-input p-3">
                  <p className="flex items-center gap-1.5 text-[11px] font-bold tracking-wide text-brand uppercase">
                    <Hash className="size-3.5 shrink-0" />
                    <span>Letter Match</span>
                  </p>
                  <p className="mt-1.5 truncate text-xs font-bold text-ink sm:text-sm">
                    {previewResult.remainingCount} letters left
                  </p>
                </div>

                <div className="min-w-0 rounded-xl border border-border-soft bg-surface-input p-3">
                  <p className="flex items-center gap-1.5 text-[11px] font-bold tracking-wide text-brand uppercase">
                    <Sparkles className="size-3.5 shrink-0" />
                    <span>Playful Vibe</span>
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {previewResult.outcome.vibeTraits.map((trait) => (
                      <span
                        key={trait}
                        className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-ink ring-1 ring-border-soft"
                      >
                        {trait}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {previewResult.shipName && (
                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border-soft bg-surface-tint px-3.5 py-2.5">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wide text-brand uppercase">
                    <Heart className="size-3.5 shrink-0 fill-brand text-brand" aria-hidden="true" />
                    <span>Ship Name</span>
                  </span>
                  <span className="text-sm font-bold text-ink">{previewResult.shipName}</span>
                </div>
              )}
            </div>

            {/* Want to Know More? + View Full Result */}
            <div className="flex flex-col gap-3 rounded-xl border border-border-badge bg-surface-tint p-3.5 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0 text-center sm:text-left">
                <p className="text-sm font-bold text-ink">Want to Know More?</p>
                <p className="text-xs text-ink-muted">
                  Full FLAMES elimination steps &amp; outcome details.
                </p>
              </div>
              <Link
                href={fullResultHref}
                onClick={() => {
                  if (submittedPair) {
                    saveFlamesSession({
                      firstName: submittedPair.firstName,
                      secondName: submittedPair.secondName,
                      hasResult: true,
                    })
                  }
                }}
                className={`${PRIMARY_BUTTON_CLASS} min-h-10 shrink-0 rounded-xl px-4 py-2 text-center text-xs sm:text-sm`}
              >
                <span>View Full Result</span>
                <ArrowRight className="size-4 shrink-0" />
              </Link>
            </div>
          </div>
        ) : (
          <div className="flex min-h-[260px] flex-col items-center justify-center rounded-2xl border border-dashed border-border-badge bg-white/70 p-6 text-center">
            <span className="grid size-12 place-items-center rounded-2xl bg-surface-pill text-brand-icon">
              <Flame className="size-6" />
            </span>
            <p className="mt-4 text-base font-bold text-ink">
              Your FLAMES Result Will Appear Here
            </p>
            <p className="mt-1.5 max-w-xs text-xs leading-5 text-ink-muted sm:text-sm">
              Enter both names and click{' '}
              <span className="font-semibold text-brand">Calculate FLAMES Match</span> to see what
              letter lands!
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
