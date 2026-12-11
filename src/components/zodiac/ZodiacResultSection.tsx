'use client'

import { ArrowUp, Coffee, Flame, Heart, MoonStar, Sparkles, Sun } from 'lucide-react'
import { AnimatedCounter } from '@/components/result/AnimatedCounter'
import { Section } from '@/components/ui/Section'
import { ZODIAC_SYMBOLS } from '@/components/zodiac/ZodiacHeroCalculatorSection'
import type { ZodiacResultDetails } from '@/lib/zodiac'

const RING_RADIUS = 50
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS

function getScoreTierLabel(score: number): string {
  if (score >= 85) return 'High'
  if (score >= 70) return 'Good'
  if (score >= 55) return 'Balanced'
  return 'Growing'
}

function ScoreRing({ score, animate = true }: { score: number; animate?: boolean }) {
  const offset = RING_CIRCUMFERENCE * (1 - Math.max(0, Math.min(100, score)) / 100)
  return (
    <div className="relative mx-auto flex h-[132px] w-[132px] items-center justify-center">
      <svg className="h-full w-full -rotate-90" viewBox="0 0 120 120" aria-hidden="true">
        <circle cx="60" cy="60" r={RING_RADIUS} fill="none" stroke="#fbe6ee" strokeWidth="10" />
        <circle
          cx="60"
          cy="60"
          r={RING_RADIUS}
          fill="none"
          stroke="url(#zodiacResultRing)"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={RING_CIRCUMFERENCE}
          strokeDashoffset={offset}
          className="transition-[stroke-dashoffset] duration-700 ease-out"
        />
        <defs>
          <linearGradient id="zodiacResultRing" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#a12651" />
            <stop offset="100%" stopColor="#861b41" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute text-center">
        {animate ? (
          <AnimatedCounter
            target={score}
            className="text-3xl font-extrabold tracking-tight text-brand tabular-nums"
          />
        ) : (
          <span className="text-3xl font-extrabold tracking-tight text-brand tabular-nums">
            {score}%
          </span>
        )}
      </div>
    </div>
  )
}

const SAMPLE_METRICS = [
  { label: 'Love', rating: 'High', score: 92 },
  { label: 'Friendship', rating: 'High', score: 90 },
  { label: 'Communication', rating: 'Good', score: 86 },
  { label: 'Understanding', rating: 'Good', score: 84 },
] as const

/** Fold 2 Zodiac Compatibility result and live breakdown section. */
export function ZodiacResultSection({ result }: { result: ZodiacResultDetails | null }) {
  if (!result) {
    return (
      <Section
        id="zodiac-result"
        tag="ZODIAC LOVE CALCULATOR RESULT"
        title="Sample Zodiac Love Calculator Result"
        subtitle="Preview how your zodiac compatibility breakdown looks once you compare two star signs with our love calculator."
      >
        <div className="mx-auto max-w-3xl rounded-[28px] border border-border-soft bg-surface-card p-6 text-center shadow-calculator sm:p-10">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-badge px-4 py-1 text-xs font-bold tracking-wider text-brand uppercase">
            <MoonStar className="size-3.5" aria-hidden="true" /> Sample Compatibility Result
          </span>

          <p className="mt-4 text-xl font-bold text-ink sm:text-2xl">
            <span className="text-brand">{ZODIAC_SYMBOLS.Aries}</span> Aries +{' '}
            <span className="text-brand">{ZODIAC_SYMBOLS.Leo}</span> Leo
          </p>

          <div className="mt-5">
            <ScoreRing score={92} animate={false} />
          </div>

          <h3 className="mt-4 text-2xl font-bold text-ink">Strong Connection</h3>

          <div className="mt-6 grid gap-3 text-left sm:grid-cols-2">
            {SAMPLE_METRICS.map((metric) => (
              <div
                key={metric.label}
                className="flex items-center justify-between rounded-2xl border border-border-soft bg-surface-tint px-4 py-3.5"
              >
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
                    {metric.label}
                  </p>
                  <p className="mt-0.5 text-base font-bold text-ink">{metric.rating}</p>
                </div>
                <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-brand ring-1 ring-border-soft">
                  {metric.score}%
                </span>
              </div>
            ))}
          </div>

          <p className="mt-6 text-xs leading-relaxed text-ink-muted sm:text-sm">
            This is an illustrative sample only. Choose your signs in the calculator above to get
            your own love percentage and personalized cosmic insights, just like a love calculator by
            name but based on the stars.
          </p>

          <a
            href="#zodiac-calculator"
            className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full bg-surface-pill px-5 text-sm font-semibold text-brand transition hover:bg-surface-badge"
          >
            <ArrowUp className="size-4" aria-hidden="true" />
            <span>Calculate Your Signs</span>
          </a>
        </div>
      </Section>
    )
  }

  return (
    <Section
      id="zodiac-result"
      tag="Cosmic Breakdown"
      title={`${result.yourSign} & ${result.theirSign} Compatibility Result`}
      subtitle="Your personalized match highlights across elemental harmony, romance, communication, and date vibes."
    >
      <div className="rounded-[28px] border border-border-soft bg-surface-card p-6 shadow-calculator sm:p-8">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-center">
          <div className="rounded-2xl border border-border-soft bg-surface-tint p-6 text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1 text-xs font-bold tracking-wider text-brand uppercase ring-1 ring-border-soft">
              <MoonStar className="size-3.5" aria-hidden="true" /> {result.matchTitle}
            </span>

            <p className="mt-4 text-lg font-bold text-ink">
              {ZODIAC_SYMBOLS[result.yourSign]} {result.yourSign} ♥{' '}
              {ZODIAC_SYMBOLS[result.theirSign]} {result.theirSign}
            </p>

            <div className="my-4">
              <ScoreRing score={result.overallScore} />
            </div>

            <p className="text-sm leading-6 text-ink-muted">{result.summaryDescription}</p>
          </div>

          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              {result.breakdown.map((item) => (
                <article
                  key={item.label}
                  className="min-w-0 rounded-2xl border border-border-soft bg-surface-page p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold tracking-wider text-brand uppercase">
                      {item.label}
                    </p>
                    <span className="text-xs font-semibold text-ink-muted">
                      {getScoreTierLabel(item.score)}
                    </span>
                  </div>
                  <p className="mt-1.5 text-2xl font-bold text-ink tabular-nums">{item.score}%</p>
                  <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-surface-pill">
                    <div
                      className="h-full rounded-full bg-brand transition-[width] duration-700 ease-out"
                      style={{ width: `${item.score}%` }}
                    />
                  </div>
                </article>
              ))}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-border-soft bg-surface-input p-4">
                <p className="flex items-center gap-1.5 text-xs font-bold text-brand uppercase">
                  <Flame className="size-3.5" aria-hidden="true" /> Element Harmony
                </p>
                <p className="mt-1 font-bold text-ink">{result.elementLabel}</p>
                <p className="mt-1 text-xs leading-5 text-ink-muted">{result.elementSummary}</p>
              </div>
              <div className="rounded-2xl border border-border-soft bg-surface-input p-4">
                <p className="flex items-center gap-1.5 text-xs font-bold text-brand uppercase">
                  <Sun className="size-3.5" aria-hidden="true" /> Sign Vibes
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {result.vibes.map((vibe) => (
                    <span
                      key={vibe}
                      className="rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-ink ring-1 ring-border-soft"
                    >
                      {vibe}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-5 md:grid-cols-3">
        <article className="min-w-0 rounded-3xl border border-border-soft bg-surface-card p-6 shadow-card">
          <Sparkles className="size-5 text-brand" aria-hidden="true" />
          <h3 className="mt-3 text-lg font-bold text-ink">Shared Strength</h3>
          <p className="mt-2 text-sm leading-6 text-ink-muted">{result.strength}</p>
        </article>
        <article className="min-w-0 rounded-3xl border border-border-soft bg-surface-card p-6 shadow-card">
          <Heart className="size-5 text-brand" aria-hidden="true" />
          <h3 className="mt-3 text-lg font-bold text-ink">Balance Tip</h3>
          <p className="mt-2 text-sm leading-6 text-ink-muted">{result.growthTip}</p>
        </article>
        <article className="min-w-0 rounded-3xl border border-border-soft bg-surface-card p-6 shadow-card">
          <Coffee className="size-5 text-brand" aria-hidden="true" />
          <h3 className="mt-3 text-lg font-bold text-ink">Ideal Date Vibe</h3>
          <p className="mt-2 text-sm leading-6 text-ink-muted">{result.dateVibe}</p>
        </article>
      </div>
    </Section>
  )
}
