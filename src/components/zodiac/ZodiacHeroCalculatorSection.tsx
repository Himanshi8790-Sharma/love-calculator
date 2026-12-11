'use client'

import { ArrowDown, ArrowLeft, Heart, MoonStar, Sparkles } from 'lucide-react'
import Link from 'next/link'
import type { FormEvent } from 'react'
import { CONTAINER_CLASS, PRIMARY_BUTTON_CLASS } from '@/data/content'
import { ZODIAC_META, ZODIAC_SIGNS, type ZodiacResultDetails, type ZodiacSign } from '@/lib/zodiac'

export const ZODIAC_SYMBOLS: Record<ZodiacSign, string> = {
  Aries: '♈',
  Taurus: '♉',
  Gemini: '♊',
  Cancer: '♋',
  Leo: '♌',
  Virgo: '♍',
  Libra: '♎',
  Scorpio: '♏',
  Sagittarius: '♐',
  Capricorn: '♑',
  Aquarius: '♒',
  Pisces: '♓',
}

type ZodiacHeroCalculatorSectionProps = {
  yourSign: ZodiacSign
  theirSign: ZodiacSign
  onYourSignChange: (sign: ZodiacSign) => void
  onTheirSignChange: (sign: ZodiacSign) => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  result: ZodiacResultDetails | null
}

/** Fold 1 hero and main Zodiac Compatibility Calculator form. */
export function ZodiacHeroCalculatorSection({
  yourSign,
  theirSign,
  onYourSignChange,
  onTheirSignChange,
  onSubmit,
  result,
}: ZodiacHeroCalculatorSectionProps) {
  const yourMeta = ZODIAC_META[yourSign]
  const theirMeta = ZODIAC_META[theirSign]

  return (
    <section
      id="zodiac-calculator"
      className="overflow-hidden border-b border-border-hero bg-[radial-gradient(ellipse_at_85%_20%,#f9dce7,transparent_58%),linear-gradient(125deg,#fff8f7,#fff0f4)]"
    >
      <div className={`${CONTAINER_CLASS} py-12 sm:py-16 lg:py-20`}>
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.02fr)] lg:items-center lg:gap-12">
          <div className="min-w-0">
            <span className="inline-flex max-w-full items-center gap-2 rounded-full border border-border-badge bg-white/80 px-4 py-1.5 text-xs font-bold tracking-wide text-brand uppercase sm:text-sm">
              <MoonStar className="size-4 shrink-0" aria-hidden="true" />
              <span>ZODIAC LOVE CALCULATOR</span>
            </span>

            <h1 className="mt-4 break-words text-3xl font-extrabold leading-tight tracking-[-0.025em] text-ink sm:text-4xl lg:text-[2.75rem]">
              {result ? (
                <>
                  {result.yourSign}{' '}
                  <span className="inline-flex align-middle text-brand" aria-hidden="true">
                    <Heart className="size-7 fill-current sm:size-8" />
                  </span>{' '}
                  {result.theirSign}
                </>
              ) : (
                <>
                  Zodiac Compatibility{' '}
                  <em className="font-semibold italic text-brand-accent">Love Calculator</em>
                </>
              )}
            </h1>

            <p className="mt-4 max-w-[54ch] text-base leading-relaxed text-ink-muted">
              Find out how well any two star signs match with our free star love calculator. See
              how they match up for elemental harmonies, communication chemistry and mutual
              strengths, and get a playful romantic vibe in seconds. It&apos;s a fun true love
              calculator soulmate check for crushes, couples and friends.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a
                href="#zodiac-result"
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border-soft bg-surface-card px-5 text-sm font-semibold text-ink transition hover:border-brand/40 hover:bg-surface-tint"
              >
                <span>{result ? 'Jump to Full Breakdown' : 'See Sample Result'}</span>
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
            <h2 className="text-xl font-bold text-ink sm:text-2xl">
              Compare Zodiac Signs with the Love Calculator
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              Choose your sign and your partner&apos;s sign to check your cosmic love match.
            </p>

            <form onSubmit={onSubmit} className="mt-5 space-y-4">
              <label className="block min-w-0 text-sm font-semibold text-ink">
                Your Zodiac Sign
                <select
                  value={yourSign}
                  onChange={(event) => onYourSignChange(event.target.value as ZodiacSign)}
                  className="mt-1.5 block w-full min-w-0 rounded-xl border border-border-input bg-surface-input px-4 py-3.5 text-base font-normal text-ink transition focus:border-brand focus:bg-white focus:outline-none"
                >
                  {ZODIAC_SIGNS.map((sign) => (
                    <option key={sign} value={sign}>
                      {ZODIAC_SYMBOLS[sign]} {sign} ({ZODIAC_META[sign].dates})
                    </option>
                  ))}
                </select>
              </label>

              <label className="block min-w-0 text-sm font-semibold text-ink">
                Partner Zodiac Sign
                <select
                  value={theirSign}
                  onChange={(event) => onTheirSignChange(event.target.value as ZodiacSign)}
                  className="mt-1.5 block w-full min-w-0 rounded-xl border border-border-input bg-surface-input px-4 py-3.5 text-base font-normal text-ink transition focus:border-brand focus:bg-white focus:outline-none"
                >
                  {ZODIAC_SIGNS.map((sign) => (
                    <option key={sign} value={sign}>
                      {ZODIAC_SYMBOLS[sign]} {sign} ({ZODIAC_META[sign].dates})
                    </option>
                  ))}
                </select>
              </label>

              <div className="grid grid-cols-2 gap-2.5 rounded-2xl border border-border-soft bg-surface-tint p-3 text-xs sm:text-sm">
                <div className="min-w-0">
                  <p className="font-semibold text-ink-muted">Your Element</p>
                  <p className="mt-0.5 truncate font-bold text-brand">
                    {yourMeta.element} · {yourMeta.trait}
                  </p>
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-ink-muted">Partner Element</p>
                  <p className="mt-0.5 truncate font-bold text-brand">
                    {theirMeta.element} · {theirMeta.trait}
                  </p>
                </div>
              </div>

              <button
                type="submit"
                className={`${PRIMARY_BUTTON_CLASS} w-full rounded-xl px-4 py-3.5 text-center text-sm sm:px-6 sm:text-base`}
              >
                <Sparkles className="size-5 shrink-0" aria-hidden="true" />
                <span>Calculate Zodiac Match</span>
              </button>

              <p className="text-center text-xs leading-relaxed text-ink-muted">
                Just for fun. Zodiac results are made for entertainment, so enjoy your love
                calculator match.
              </p>
            </form>
          </div>
        </div>
      </div>
    </section>
  )
}
