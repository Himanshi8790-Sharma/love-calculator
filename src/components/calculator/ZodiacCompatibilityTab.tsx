'use client'

import { ArrowRight, CheckCircle2, Flame, MoonStar, Sparkles } from 'lucide-react'
import Link from 'next/link'
import { type FormEvent, useState } from 'react'
import { AnimatedCounter } from '@/components/result/AnimatedCounter'
import { HeartSurprise } from '@/components/ui/HeartSurprise'
import { PRIMARY_BUTTON_CLASS } from '@/data/content'
import { saveZodiacSession } from '@/lib/calculatorSession'
import {
  ZODIAC_SIGNS,
  type ZodiacResultDetails,
  type ZodiacSign,
  getZodiacResult,
} from '@/lib/zodiac'

export { ZODIAC_SIGNS }

export function ZodiacCompatibilityTab() {
  const [yourSign, setYourSign] = useState<ZodiacSign>('Aries')
  const [theirSign, setTheirSign] = useState<ZodiacSign>('Libra')
  const [submittedSigns, setSubmittedSigns] = useState<{
    yourSign: ZodiacSign
    theirSign: ZodiacSign
  } | null>(null)
  const [surpriseId, setSurpriseId] = useState(0)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSurpriseId((current) => current + 1)
    setSubmittedSigns({ yourSign, theirSign })
    saveZodiacSession({ yourSign, theirSign, hasResult: true, shouldScroll: true })
  }

  const previewResult: ZodiacResultDetails | null = submittedSigns
    ? getZodiacResult(submittedSigns.yourSign, submittedSigns.theirSign)
    : null

  const fullResultHref = submittedSigns ? '/zodiac-compatibility/#zodiac-result' : null

  return (
    <div className="grid min-w-0 divide-y divide-border-soft lg:grid-cols-2 lg:divide-x lg:divide-y-0">
      {/* Left Pane: Zodiac Inputs & Calculate Button */}
      <div className="flex min-w-0 flex-col justify-between p-5 sm:p-8">
        <div>
          <div className="flex items-start gap-3.5">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-surface-pill text-brand-icon">
              <MoonStar className="size-5" />
            </span>
            <div className="min-w-0">
              <h2 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
                Zodiac Compatibility
              </h2>
              <p className="mt-1 text-sm text-ink-muted">
                Compare two star signs to explore cosmic harmony and romantic energy.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 min-w-0 space-y-4">
            <label className="block min-w-0 text-sm font-semibold text-ink">
              Your Zodiac Sign
              <select
                value={yourSign}
                onChange={(event) => {
                  setYourSign(event.target.value as ZodiacSign)
                  setSubmittedSigns(null)
                }}
                className="mt-1.5 block w-full min-w-0 rounded-xl border border-border-input bg-surface-input px-4 py-3.5 text-base font-normal text-ink transition focus:border-brand focus:bg-white focus:outline-none"
              >
                {ZODIAC_SIGNS.map((sign) => (
                  <option key={sign} value={sign}>
                    {sign}
                  </option>
                ))}
              </select>
            </label>

            <label className="block min-w-0 text-sm font-semibold text-ink">
              Partner Zodiac Sign
              <select
                value={theirSign}
                onChange={(event) => {
                  setTheirSign(event.target.value as ZodiacSign)
                  setSubmittedSigns(null)
                }}
                className="mt-1.5 block w-full min-w-0 rounded-xl border border-border-input bg-surface-input px-4 py-3.5 text-base font-normal text-ink transition focus:border-brand focus:bg-white focus:outline-none"
              >
                {ZODIAC_SIGNS.map((sign) => (
                  <option key={sign} value={sign}>
                    {sign}
                  </option>
                ))}
              </select>
            </label>

            <button
              type="submit"
              className={`${PRIMARY_BUTTON_CLASS} mt-2 w-full rounded-xl px-4 py-3.5 text-center text-sm sm:px-6 sm:text-base`}
            >
              <MoonStar className="size-5 shrink-0" />
              <span>Calculate Zodiac Compatibility</span>
              <ArrowRight className="size-4 shrink-0" />
            </button>
          </form>
        </div>

        <p className="mt-6 border-t border-border-soft pt-4 text-xs text-ink-muted sm:text-sm">
          ✦ Cosmic star-sign insights are crafted just for fun.
        </p>
      </div>

      {/* Right Pane: Empty before submit, Result preview after submit */}
      <div
        aria-live="polite"
        className="relative flex min-w-0 flex-col justify-center bg-surface-input/50 p-5 sm:p-8"
      >
        {surpriseId > 0 && <HeartSurprise key={surpriseId} trigger={surpriseId} />}
        {previewResult && fullResultHref ? (
          <div className="min-w-0 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border-soft bg-surface-tint px-4 py-2.5">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-brand sm:text-sm">
                <CheckCircle2 className="size-4 shrink-0" />
                <span>Cosmic Match Ready!</span>
              </span>
              <span className="rounded-full bg-white px-3 py-0.5 text-xs font-semibold text-ink">
                {previewResult.yourSign} ♥ {previewResult.theirSign}
              </span>
            </div>

            <div className="rounded-2xl border border-border-soft bg-white p-4 shadow-sm sm:p-5">
              <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-center">
                <div className="flex shrink-0 flex-col items-center justify-center rounded-2xl border border-border-soft bg-surface-tint px-5 py-3 text-center">
                  <div className="flex items-center gap-1.5">
                    <MoonStar className="size-5 text-brand" />
                    <AnimatedCounter
                      target={previewResult.overallScore}
                      className="text-3xl font-bold tracking-tight text-brand tabular-nums sm:text-4xl"
                    />
                  </div>
                  <div
                    className="mt-2 h-1.5 w-16 overflow-hidden rounded-full bg-white"
                    role="progressbar"
                    aria-label="Zodiac compatibility percentage"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={previewResult.overallScore}
                  >
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-brand-accent to-brand transition-[width] duration-700 ease-out"
                      style={{ width: `${previewResult.overallScore}%` }}
                    />
                  </div>
                </div>

                <div className="min-w-0 flex-1 text-center sm:text-left">
                  <p className="text-xs font-bold tracking-wider text-brand uppercase">
                    {previewResult.matchTitle}!
                  </p>
                  <p className="mt-1 text-xs leading-5 text-ink-muted sm:text-sm sm:leading-6">
                    {previewResult.summaryDescription}
                  </p>
                </div>
              </div>

              {/* Element Harmony & Cosmic Vibe side by side */}
              <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                <div className="min-w-0 rounded-xl border border-border-soft bg-surface-input p-3">
                  <p className="flex items-center gap-1.5 text-[11px] font-bold tracking-wide text-brand uppercase">
                    <Flame className="size-3.5 shrink-0" />
                    <span>Element Harmony</span>
                  </p>
                  <p className="mt-1.5 truncate text-xs font-bold text-ink sm:text-sm">
                    {previewResult.elementLabel}
                  </p>
                </div>

                <div className="min-w-0 rounded-xl border border-border-soft bg-surface-input p-3">
                  <p className="flex items-center gap-1.5 text-[11px] font-bold tracking-wide text-brand uppercase">
                    <Sparkles className="size-3.5 shrink-0" />
                    <span>Cosmic Vibe</span>
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {previewResult.vibes.slice(0, 3).map((vibe) => (
                      <span
                        key={vibe}
                        className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-ink ring-1 ring-border-soft"
                      >
                        {vibe}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Want to Know More? + View Full Result */}
            <div className="flex flex-col gap-3 rounded-xl border border-border-badge bg-surface-tint p-3.5 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0 text-center sm:text-left">
                <p className="text-sm font-bold text-ink">Want to Know More?</p>
                <p className="text-xs text-ink-muted">
                  Full zodiac breakdown, strengths &amp; date vibe.
                </p>
              </div>
              <Link
                href={fullResultHref}
                scroll={false}
                onClick={() => {
                  if (submittedSigns) {
                    saveZodiacSession({
                      yourSign: submittedSigns.yourSign,
                      theirSign: submittedSigns.theirSign,
                      hasResult: true,
                      shouldScroll: true,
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
              <MoonStar className="size-6" />
            </span>
            <p className="mt-4 text-base font-bold text-ink">
              Your Zodiac Result Will Appear Here
            </p>
            <p className="mt-1.5 max-w-xs text-xs leading-5 text-ink-muted sm:text-sm">
              Choose both zodiac signs and click{' '}
              <span className="font-semibold text-brand">Calculate Zodiac Compatibility</span> to
              preview your cosmic match.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
