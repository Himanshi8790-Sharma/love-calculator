'use client'

import {
  ArrowLeft,
  Coffee,
  Flame,
  Heart,
  MoonStar,
  Sparkles,
  Sun,
} from 'lucide-react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { type FormEvent, useEffect, useState } from 'react'
import { AnimatedCounter } from '@/components/result/AnimatedCounter'
import { Section } from '@/components/ui/Section'
import { CONTAINER_CLASS, PRIMARY_BUTTON_CLASS } from '@/data/content'
import {
  ZODIAC_META,
  ZODIAC_SIGNS,
  type ZodiacSign,
  getZodiacResult,
  parseZodiacSign,
} from '@/lib/zodiac'

export function ZodiacPageFallback() {
  return <ZodiacPageView initialYour="Aries" initialTheir="Libra" hasQuery={false} />
}

function ZodiacPageView({
  initialYour,
  initialTheir,
  hasQuery,
}: {
  initialYour: ZodiacSign
  initialTheir: ZodiacSign
  hasQuery: boolean
}) {
  const router = useRouter()
  const [yourSign, setYourSign] = useState<ZodiacSign>(initialYour)
  const [theirSign, setTheirSign] = useState<ZodiacSign>(initialTheir)
  const [activePair, setActivePair] = useState<{
    your: ZodiacSign
    their: ZodiacSign
  } | null>(hasQuery ? { your: initialYour, their: initialTheir } : null)

  useEffect(() => {
    setYourSign(initialYour)
    setTheirSign(initialTheir)
    if (hasQuery) {
      setActivePair({ your: initialYour, their: initialTheir })
    }
  }, [initialYour, initialTheir, hasQuery])

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setActivePair({ your: yourSign, their: theirSign })
    router.replace(
      `/zodiac-compatibility?${new URLSearchParams({ your: yourSign, their: theirSign }).toString()}`,
      { scroll: false },
    )
  }

  const result = activePair ? getZodiacResult(activePair.your, activePair.their) : null

  return (
    <>
      <section className="overflow-hidden border-b border-border-hero bg-[radial-gradient(ellipse_at_85%_20%,#f9dce7,transparent_58%),linear-gradient(125deg,#fff8f7,#fff0f4)]">
        <div className={`${CONTAINER_CLASS} py-12 sm:py-16 lg:py-20`}>
          <div className="mx-auto max-w-4xl min-w-0">
            <div className="text-center">
              <span className="inline-flex max-w-full items-center gap-2 rounded-full border border-border-badge bg-white/75 px-4 py-2 text-xs font-bold tracking-wide text-brand uppercase sm:text-sm">
                <MoonStar className="size-4 shrink-0" />
                <span>Zodiac Compatibility</span>
              </span>
              <h1 className="mt-4 break-words text-3xl font-bold leading-tight tracking-tight text-ink sm:text-5xl">
                {result ? (
                  <>
                    {result.yourSign}{' '}
                    <span className="inline-flex align-middle text-brand" aria-hidden="true">
                      <Heart className="size-7 fill-current sm:size-9" />
                    </span>{' '}
                    {result.theirSign}
                  </>
                ) : (
                  <>
                    Zodiac{' '}
                    <em className="font-semibold italic text-brand-accent">Compatibility</em>
                  </>
                )}
              </h1>
              <p className="mx-auto mt-3 max-w-xl text-base leading-7 text-ink-muted">
                Compare any two zodiac signs to explore cosmic harmony, elemental balance, and
                romantic vibes.
              </p>
            </div>

            <div className="mt-8 grid gap-6 lg:grid-cols-2">
              {/* Sign Selector Card */}
              <div className="min-w-0 rounded-[24px] border border-white bg-surface-card p-6 shadow-calculator sm:rounded-[30px] sm:p-8">
                <h2 className="text-xl font-bold text-ink sm:text-2xl">
                  Compare Zodiac Signs
                </h2>
                <p className="mt-1 text-sm text-ink-muted">
                  Pick both signs to view your complete cosmic match.
                </p>

                <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                  <label className="block min-w-0 text-sm font-semibold text-ink">
                    Your Zodiac Sign
                    <select
                      value={yourSign}
                      onChange={(event) => setYourSign(event.target.value as ZodiacSign)}
                      className="mt-1.5 block w-full min-w-0 rounded-xl border border-border-input bg-surface-input px-4 py-3.5 text-base font-normal text-ink transition focus:border-brand focus:bg-white focus:outline-none"
                    >
                      {ZODIAC_SIGNS.map((sign) => (
                        <option key={sign} value={sign}>
                          {sign} ({ZODIAC_META[sign].dates})
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block min-w-0 text-sm font-semibold text-ink">
                    Partner Zodiac Sign
                    <select
                      value={theirSign}
                      onChange={(event) => setTheirSign(event.target.value as ZodiacSign)}
                      className="mt-1.5 block w-full min-w-0 rounded-xl border border-border-input bg-surface-input px-4 py-3.5 text-base font-normal text-ink transition focus:border-brand focus:bg-white focus:outline-none"
                    >
                      {ZODIAC_SIGNS.map((sign) => (
                        <option key={sign} value={sign}>
                          {sign} ({ZODIAC_META[sign].dates})
                        </option>
                      ))}
                    </select>
                  </label>

                  <button
                    type="submit"
                    className={`${PRIMARY_BUTTON_CLASS} w-full rounded-xl px-4 py-3.5 text-center text-sm sm:px-6 sm:text-base`}
                  >
                    <Sparkles className="size-5 shrink-0" />
                    <span>Calculate Zodiac Match</span>
                  </button>
                </form>

                <div className="mt-5 text-center">
                  <Link
                    href="/"
                    className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-brand transition hover:underline"
                  >
                    <ArrowLeft className="size-4 shrink-0" />
                    <span>Back to Love Calculator</span>
                  </Link>
                </div>
              </div>

              {/* Result Card */}
              <div className="flex min-w-0 flex-col justify-center rounded-[24px] border border-white bg-surface-card p-6 shadow-calculator sm:rounded-[30px] sm:p-8">
                {result ? (
                  <div className="space-y-4 text-center">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-tint px-4 py-1 text-xs font-bold tracking-wider text-brand uppercase">
                      <MoonStar className="size-3.5" /> {result.matchTitle}
                    </span>

                    <div className="rounded-2xl border border-border-soft bg-surface-tint p-5">
                      <AnimatedCounter
                        target={result.overallScore}
                        className="text-5xl font-bold tracking-tight text-brand tabular-nums"
                      />
                      <div className="mx-auto my-3 h-2.5 w-full max-w-xs overflow-hidden rounded-full bg-white">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-brand-accent to-brand transition-[width] duration-700 ease-out"
                          style={{ width: `${result.overallScore}%` }}
                        />
                      </div>
                      <p className="text-sm leading-6 text-ink-muted">
                        {result.summaryDescription}
                      </p>
                    </div>

                    <div className="grid gap-3 text-left sm:grid-cols-2">
                      <div className="rounded-xl border border-border-soft bg-surface-input p-3.5">
                        <p className="flex items-center gap-1.5 text-xs font-bold text-brand uppercase">
                          <Flame className="size-3.5" /> Element Harmony
                        </p>
                        <p className="mt-1 font-bold text-ink">{result.elementLabel}</p>
                        <p className="mt-1 text-xs leading-5 text-ink-muted">
                          {result.elementSummary}
                        </p>
                      </div>
                      <div className="rounded-xl border border-border-soft bg-surface-input p-3.5">
                        <p className="flex items-center gap-1.5 text-xs font-bold text-brand uppercase">
                          <Sun className="size-3.5" /> Sign Vibes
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
                ) : (
                  <div className="flex min-h-[240px] flex-col items-center justify-center rounded-2xl border border-dashed border-border-badge bg-surface-input/60 p-6 text-center">
                    <MoonStar className="size-8 text-brand" />
                    <p className="mt-3 text-base font-bold text-ink">
                      Select Two Signs to See Results
                    </p>
                    <p className="mt-1 text-sm text-ink-muted">
                      Choose your zodiac sign and theirs, then click Calculate Zodiac Match.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {result && (
        <div className="bg-surface-soft">
          <Section
            tag="Cosmic Breakdown"
            title={`${result.yourSign} & ${result.theirSign} Insights`}
            subtitle="Playful compatibility highlights across romance, communication, trust, and date vibes."
          >
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {result.breakdown.map((item) => (
                <article
                  key={item.label}
                  className="min-w-0 rounded-3xl border border-border-soft bg-surface-card p-6 shadow-card"
                >
                  <p className="text-xs font-bold tracking-wider text-brand uppercase">
                    {item.label}
                  </p>
                  <p className="mt-2 text-3xl font-bold text-ink tabular-nums">{item.score}%</p>
                  <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-surface-pill">
                    <div
                      className="h-full rounded-full bg-brand"
                      style={{ width: `${item.score}%` }}
                    />
                  </div>
                </article>
              ))}
            </div>

            <div className="mt-6 grid gap-5 md:grid-cols-3">
              <article className="min-w-0 rounded-3xl border border-border-soft bg-surface-card p-6 shadow-card">
                <Sparkles className="size-5 text-brand" />
                <h3 className="mt-3 text-lg font-bold text-ink">Shared Strength</h3>
                <p className="mt-2 text-sm leading-6 text-ink-muted">{result.strength}</p>
              </article>
              <article className="min-w-0 rounded-3xl border border-border-soft bg-surface-card p-6 shadow-card">
                <Heart className="size-5 text-brand" />
                <h3 className="mt-3 text-lg font-bold text-ink">Balance Tip</h3>
                <p className="mt-2 text-sm leading-6 text-ink-muted">{result.growthTip}</p>
              </article>
              <article className="min-w-0 rounded-3xl border border-border-soft bg-surface-card p-6 shadow-card">
                <Coffee className="size-5 text-brand" />
                <h3 className="mt-3 text-lg font-bold text-ink">Ideal Date Vibe</h3>
                <p className="mt-2 text-sm leading-6 text-ink-muted">{result.dateVibe}</p>
              </article>
            </div>
          </Section>
        </div>
      )}
    </>
  )
}

export function ZodiacPageClient() {
  const searchParams = useSearchParams()
  const yourParam = searchParams.get('your')
  const theirParam = searchParams.get('their')
  const hasQuery = Boolean(yourParam && theirParam)

  return (
    <ZodiacPageView
      initialYour={parseZodiacSign(yourParam, 'Aries')}
      initialTheir={parseZodiacSign(theirParam, 'Libra')}
      hasQuery={hasQuery}
    />
  )
}
