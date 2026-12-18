'use client'

import Link from 'next/link'
import { ArrowDown, ArrowRight, Flame, Heart, Sparkles } from 'lucide-react'
import { CONTAINER_CLASS, PRIMARY_BUTTON_CLASS } from '@/data/content'
import { saveLoveResultSession } from '@/lib/calculatorSession'

const RING_RADIUS = 50
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS
const SAMPLE_SCORE = 90
const SAMPLE_OFFSET = RING_CIRCUMFERENCE * (1 - SAMPLE_SCORE / 100)

/** Fold 1 hero section for the How It Works page with an illustrative score card. */
export function HowItWorksHeroSection() {
  return (
    <section
      aria-labelledby="how-it-works-hero-heading"
      className="border-b border-border-hero bg-[radial-gradient(ellipse_at_85%_20%,#f9dce7,transparent_58%),linear-gradient(125deg,#fff8f7,#fff0f4)] py-12 sm:py-16 lg:py-20"
    >
      <div className={`${CONTAINER_CLASS} grid gap-10 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:items-center`}>
        <div className="min-w-0">
          <span className="inline-flex items-center gap-2 rounded-full border border-border-badge bg-surface-badge px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.06em] text-brand sm:text-sm">
            <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>HOW THE LOVE CALCULATOR WORKS</span>
          </span>

          <h1
            id="how-it-works-hero-heading"
            className="mt-4 text-3xl font-extrabold leading-tight tracking-[-0.025em] text-ink sm:text-4xl lg:text-[2.75rem]"
          >
            See How Our Love Calculator Turns Two Names Into A Love Score
          </h1>

          <p className="mt-4 max-w-[58ch] text-base leading-relaxed text-ink-muted sm:text-[1.0625rem]">
            Type the name of Type Two and select the Relationship type to obtain the love mark
            instantly. The calculations produced by our Love Calculator do not vary based on the
            order in which the names are entered, it only calculates A or B first and sorts B or A
            before it calculates. It&apos;s a straightforward, enjoyable love generator just for the
            enjoyment of it.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3.5">
            <Link href="/calculator" className={`${PRIMARY_BUTTON_CLASS} px-7 text-sm sm:text-base`}>
              <span>Try the Calculator</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <a
              href="#three-steps"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-border-soft bg-surface-card px-6 text-sm font-semibold text-ink transition hover:border-brand/40 hover:bg-surface-tint sm:text-base"
            >
              <span>See the 3 Steps</span>
              <ArrowDown className="h-4 w-4 text-brand" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="min-w-0">
          <div className="mx-auto max-w-[440px] rounded-[28px] border border-border-soft bg-surface-card p-6 text-center shadow-calculator sm:p-8">
            <div className="inline-flex flex-wrap items-center justify-center gap-2 text-sm font-semibold text-ink sm:text-base">
              <span>Romeo</span>
              <Heart className="h-4 w-4 fill-brand text-brand" aria-hidden="true" />
              <span>Juliet</span>
            </div>

            <div className="relative mx-auto mt-5 flex h-[126px] w-[126px] items-center justify-center">
              <svg className="h-full w-full -rotate-90" viewBox="0 0 120 120" aria-hidden="true">
                <circle
                  cx="60"
                  cy="60"
                  r={RING_RADIUS}
                  fill="none"
                  stroke="#fbe6ee"
                  strokeWidth="10"
                />
                <circle
                  cx="60"
                  cy="60"
                  r={RING_RADIUS}
                  fill="none"
                  stroke="url(#hiwHeroRing)"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={RING_CIRCUMFERENCE}
                  strokeDashoffset={SAMPLE_OFFSET}
                />
                <defs>
                  <linearGradient id="hiwHeroRing" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#a12651" />
                    <stop offset="100%" stopColor="#861b41" />
                  </linearGradient>
                </defs>
              </svg>
              <span className="absolute text-3xl font-extrabold tracking-tight text-brand">
                90%
              </span>
            </div>

            <h2 className="mt-4 text-2xl font-bold text-ink">Lovers</h2>
            <p className="mt-1 text-sm font-medium text-ink-muted">Cosmic Soulmates!</p>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border-soft bg-surface-tint px-3.5 py-1.5 text-xs font-semibold text-ink sm:text-sm">
                <Flame className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
                Chemistry: 100%
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border-soft bg-surface-tint px-3.5 py-1.5 text-xs font-semibold text-ink sm:text-sm">
                <Sparkles className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
                Compatibility: 88%
              </span>
            </div>

            <p className="mt-5 text-sm leading-relaxed text-ink-muted">
              Cosmic soulmates! The stars themselves align when you&apos;re together.
            </p>

            <div className="mt-6 flex flex-col gap-2.5">
              <Link
                href="/result/"
                onClick={() =>
                  saveLoveResultSession({
                    firstName: 'Romeo',
                    secondName: 'Juliet',
                    firstGender: 'male',
                    secondGender: 'female',
                    mode: 'Love',
                  })
                }
                className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-brand px-4 text-sm font-semibold text-white transition hover:bg-brand-hover"
              >
                View Sample Result
              </Link>
              <Link
                href="/calculator"
                className="inline-flex min-h-11 w-full items-center justify-center rounded-xl border border-border-soft bg-surface-page px-4 text-sm font-semibold text-brand transition hover:bg-surface-tint"
              >
                Try Another Pair
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
