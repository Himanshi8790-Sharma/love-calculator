'use client'

import { ArrowRight, CheckCircle2, Heart, Palette, RotateCcw, Sparkles } from 'lucide-react'
import Link from 'next/link'
import { type FormEvent, useEffect, useRef } from 'react'
import { AnimatedCounter } from '@/components/result/AnimatedCounter'
import { NameHistoryInput } from '@/components/ui/NameHistoryInput'
import { MODE_SECOND_LABELS, PRIMARY_BUTTON_CLASS } from '@/data/content'
import type { CalculatorMode, Gender } from '@/lib/calculator'
import type { LoveResultDetails } from '@/lib/resultDetails'
import { saveLoveResultSession } from '@/lib/calculatorSession'
import { useNameHistory } from '@/lib/useNameHistory'

type LoveCalculatorTabProps = {
  mode: CalculatorMode
  firstName: string
  secondName: string
  firstGender: Gender
  secondGender: Gender
  validationError?: string | null
  previewDetails: LoveResultDetails | null
  fullResultHref: string | null
  onFirstNameChange: (value: string) => void
  onSecondNameChange: (value: string) => void
  onFirstGenderChange: (gender: Gender) => void
  onSecondGenderChange: (gender: Gender) => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  onReset?: () => void
}

function GenderSelector({
  label,
  value,
  onChange,
}: {
  label: string
  value: Gender
  onChange: (gender: Gender) => void
}) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="inline-flex shrink-0 rounded-lg border border-border-soft bg-surface-soft/70 p-0.5"
    >
      {(['male', 'female'] as const).map((option) => {
        const active = value === option
        return (
          <button
            key={option}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(option)}
            className={`rounded-md px-2.5 py-1 text-xs font-semibold capitalize transition ${
              active
                ? 'bg-brand text-white shadow-sm'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            {option}
          </button>
        )
      })}
    </div>
  )
}

export function LoveCalculatorTab({
  mode,
  firstName,
  secondName,
  firstGender,
  secondGender,
  validationError,
  previewDetails,
  fullResultHref,
  onFirstNameChange,
  onSecondNameChange,
  onFirstGenderChange,
  onSecondGenderChange,
  onSubmit,
  onReset,
}: LoveCalculatorTabProps) {
  const { history, saveNames, clearHistory } = useNameHistory()
  const resultRef = useRef<HTMLDivElement | null>(null)
  const shouldScrollRef = useRef(false)

  useEffect(() => {
    if (previewDetails && shouldScrollRef.current) {
      shouldScrollRef.current = false
      resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }, [previewDetails])

  function handleFormSubmit(event: FormEvent<HTMLFormElement>) {
    if (firstName.trim() && secondName.trim()) {
      saveNames(firstName, secondName)
    }
    shouldScrollRef.current = true
    onSubmit(event)
  }

  const fields = [
    {
      id: 'first-name',
      value: firstName,
      onChange: onFirstNameChange,
      gender: firstGender,
      onGenderChange: onFirstGenderChange,
      label: 'Your Name',
      genderLabel: 'Your Gender',
      placeholder: 'e.g. Alex',
    },
    {
      id: 'second-name',
      value: secondName,
      onChange: onSecondNameChange,
      gender: secondGender,
      onGenderChange: onSecondGenderChange,
      label: MODE_SECOND_LABELS[mode],
      genderLabel: 'Partner Gender',
      placeholder: 'e.g. Jamie',
    },
  ]

  return (
    <div className="grid min-w-0 divide-y divide-border-soft lg:grid-cols-2 lg:divide-x lg:divide-y-0">
      {/* Left Pane: Inputs & Calculate Button */}
      <div className="flex min-w-0 flex-col justify-between p-5 sm:p-8">
        <div>
          <div className="flex items-start gap-3.5">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-surface-pill text-brand-icon">
              <Heart className="size-5" />
            </span>
            <div className="min-w-0">
              <h2 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
                Find Your {mode} Score
              </h2>
              <p className="mt-1 text-sm text-ink-muted">
                Enter your name, partner name, and gender to see how you match.
              </p>
            </div>
          </div>

          <form onSubmit={handleFormSubmit} noValidate className="mt-6 min-w-0 space-y-4">
            {fields.map(
              ({
                id,
                value,
                onChange,
                gender,
                onGenderChange,
                label,
                genderLabel,
                placeholder,
              }) => (
                <div key={id} className="min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label htmlFor={id} className="text-sm font-semibold text-ink">
                      {label}
                    </label>
                    <GenderSelector
                      label={genderLabel}
                      value={gender}
                      onChange={onGenderChange}
                    />
                  </div>
                  <div className="mt-1.5">
                    <NameHistoryInput
                      id={id}
                      required
                      pattern=".*\S.*"
                      maxLength={60}
                      value={value}
                      onChange={onChange}
                      history={history}
                      onClearHistory={clearHistory}
                      placeholder={placeholder}
                      className="block w-full min-w-0 rounded-xl border border-border-input bg-surface-input px-4 py-3.5 text-base font-normal text-ink placeholder:text-ink-placeholder transition focus:border-brand focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>
              ),
            )}

            {validationError && (
              <p role="alert" className="text-sm font-medium text-brand">
                {validationError}
              </p>
            )}

            <button
              type="submit"
              className={`${PRIMARY_BUTTON_CLASS} mt-2 w-full rounded-xl px-4 py-3.5 text-center text-sm sm:px-6 sm:text-base`}
            >
              <Heart className="size-5 shrink-0" />
              <span>Calculate {mode} Percentage</span>
              <ArrowRight className="size-4 shrink-0" />
            </button>
          </form>
        </div>

        <p className="mt-6 border-t border-border-soft pt-4 text-xs text-ink-muted sm:text-sm">
          ♡ Just for fun. Your names stay in this browser session.
        </p>
      </div>

      {/* Right Pane: Empty before submit, Result after submit */}
      <div
        ref={resultRef}
        id="love-result-preview"
        aria-live="polite"
        className="flex min-w-0 scroll-mt-24 flex-col justify-center bg-surface-input/50 p-5 sm:p-8"
      >
        {previewDetails && fullResultHref ? (
          <div className="min-w-0 space-y-3.5">
            {/* Status header bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border-soft bg-surface-tint px-4 py-2.5">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-brand sm:text-sm">
                <CheckCircle2 className="size-4 shrink-0" />
                <span>Compatibility Ready!</span>
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <span className="max-w-full truncate rounded-full bg-white px-3 py-0.5 text-xs font-semibold text-ink">
                  {previewDetails.firstName} ({previewDetails.firstGender === 'male' ? 'M' : 'F'})
                  {' & '}
                  {previewDetails.secondName} ({previewDetails.secondGender === 'male' ? 'M' : 'F'})
                </span>
                {onReset && (
                  <button
                    type="button"
                    onClick={onReset}
                    aria-label="Reset calculator"
                    className="inline-flex items-center gap-1 rounded-full border border-border-soft bg-white px-2.5 py-0.5 text-xs font-semibold text-ink-muted transition hover:border-brand hover:text-brand"
                  >
                    <RotateCcw className="size-3 shrink-0" aria-hidden="true" />
                    <span>Reset</span>
                  </button>
                )}
              </div>
            </div>

            {/* Score + Description */}
            <div className="rounded-2xl border border-border-soft bg-white p-4 shadow-sm sm:p-5">
              <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-center">
                <div className="flex shrink-0 flex-col items-center justify-center rounded-2xl border border-border-soft bg-surface-tint px-5 py-3 text-center">
                  <div className="flex items-center gap-1.5">
                    <Heart className="size-5 animate-pulse fill-brand text-brand" />
                    <AnimatedCounter
                      target={previewDetails.overallScore}
                      className="text-3xl font-bold tracking-tight text-brand tabular-nums sm:text-4xl"
                    />
                  </div>
                  <div
                    className="mt-2 h-1.5 w-16 overflow-hidden rounded-full bg-white"
                    role="progressbar"
                    aria-label={`${mode} percentage`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={previewDetails.overallScore}
                  >
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-brand-accent to-brand transition-[width] duration-700 ease-out"
                      style={{ width: `${previewDetails.overallScore}%` }}
                    />
                  </div>
                </div>

                <div className="min-w-0 flex-1 text-center sm:text-left">
                  <p className="text-xs font-bold tracking-wider text-brand uppercase">
                    {previewDetails.bandLabel}!
                  </p>
                  <p className="mt-1 text-xs leading-5 text-ink-muted sm:text-sm sm:leading-6">
                    {previewDetails.summaryDescription}
                  </p>
                </div>
              </div>

              {/* Couple Vibe & Lucky Color side by side */}
              <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                <div className="min-w-0 rounded-xl border border-border-soft bg-surface-input p-3">
                  <p className="flex items-center gap-1.5 text-[11px] font-bold tracking-wide text-brand uppercase">
                    <Sparkles className="size-3.5 shrink-0" />
                    <span>Couple Vibe</span>
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {previewDetails.personalityTraits.slice(0, 3).map((trait) => (
                      <span
                        key={trait.name}
                        className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-ink ring-1 ring-border-soft"
                      >
                        {trait.name}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex min-w-0 items-center justify-between gap-2.5 rounded-xl border border-border-soft bg-surface-input p-3">
                  <div className="min-w-0">
                    <p className="flex items-center gap-1.5 text-[11px] font-bold tracking-wide text-brand uppercase">
                      <Palette className="size-3.5 shrink-0" />
                      <span>Lucky Color</span>
                    </p>
                    <p className="mt-1 truncate text-xs font-bold text-ink sm:text-sm">
                      {previewDetails.luckyColor.name}
                    </p>
                  </div>
                  <span
                    className="size-8 shrink-0 rounded-full border-2 border-white shadow-sm ring-1 ring-border-soft"
                    style={{ backgroundColor: previewDetails.luckyColor.hex }}
                    aria-label={`Color preview for ${previewDetails.luckyColor.name}`}
                  />
                </div>
              </div>

              {previewDetails.shipName && (
                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border-soft bg-surface-tint px-3.5 py-2.5">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wide text-brand uppercase">
                    <Heart className="size-3.5 shrink-0 fill-brand text-brand" aria-hidden="true" />
                    <span>Ship Name</span>
                  </span>
                  <span className="text-sm font-bold text-ink">{previewDetails.shipName}</span>
                </div>
              )}
            </div>

            {/* Want to Know More? + View Full Result */}
            <div className="flex flex-col gap-3 rounded-xl border border-border-badge bg-surface-tint p-3.5 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0 text-center sm:text-left">
                <p className="text-sm font-bold text-ink">Want to Know More?</p>
                <p className="text-xs text-ink-muted">
                  Full breakdown, predictions &amp; timeline.
                </p>
              </div>
              <Link
                href={fullResultHref}
                onClick={() => {
                  saveLoveResultSession({
                    firstName: previewDetails.firstName,
                    secondName: previewDetails.secondName,
                    firstGender: previewDetails.firstGender,
                    secondGender: previewDetails.secondGender,
                    mode: previewDetails.mode,
                  })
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
              <Heart className="size-6" />
            </span>
            <p className="mt-4 text-base font-bold text-ink">
              Your {mode} Result Will Appear Here
            </p>
            <p className="mt-1.5 max-w-xs text-xs leading-5 text-ink-muted sm:text-sm">
              Enter both names, choose Male or Female, and click{' '}
              <span className="font-semibold text-brand">Calculate {mode} Percentage</span> to
              reveal your match.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
