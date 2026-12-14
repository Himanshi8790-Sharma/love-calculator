'use client'

import {
  BarChart3,
  Bird,
  CalendarHeart,
  CalendarRange,
  Clock,
  Coffee,
  Compass,
  Eye,
  Feather,
  Flame,
  Gift,
  Heart,
  HeartHandshake,
  Infinity as InfinityIcon,
  Leaf,
  Moon,
  Palette,
  PartyPopper,
  PawPrint,
  Plane,
  ShieldCheck,
  Sparkles,
  Sun,
  Users,
} from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { AnimatedCounter } from '@/components/result/AnimatedCounter'
import { CONTAINER_CLASS } from '@/data/content'
import type { LoveResultDetails } from '@/lib/resultDetails'

const BREAKDOWN_ICONS = {
  passion: Flame,
  trust: ShieldCheck,
  fun: PartyPopper,
  longTerm: InfinityIcon,
} as const

const ENERGY_ICONS = {
  romance: Heart,
  friendship: Users,
  adventure: Compass,
  peace: Leaf,
} as const

const SYMBOL_ICONS = {
  infinity: InfinityIcon,
  sparkle: Sparkles,
  compass: Compass,
  sun: Sun,
  moon: Moon,
  feather: Feather,
} as const

const TIMELINE_ICONS = [Sparkles, Compass, Gift, Heart] as const

const CARD_BASE =
  'flex min-w-0 flex-col rounded-[24px] border border-border-soft bg-surface-card p-6 shadow-card transition duration-300 hover:-translate-y-0.5 hover:shadow-calculator sm:p-7'

function CardHeader({ icon, title }: { icon: ReactNode; title: string }) {
  return (
    <div className="mb-5 flex items-center gap-3">
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-surface-tint text-brand ring-1 ring-border-soft">
        {icon}
      </span>
      <h3 className="text-lg font-bold tracking-tight text-ink">{title}</h3>
    </div>
  )
}

function SpiritAnimalEmblem({
  animalKey,
}: {
  animalKey: LoveResultDetails['predictions']['spiritAnimal']['key']
}) {
  if (animalKey === 'swan' || animalKey === 'owl') {
    return <Bird className="size-7" aria-hidden="true" />
  }
  if (animalKey === 'butterfly') {
    return <Sparkles className="size-7" aria-hidden="true" />
  }
  return <PawPrint className="size-7" aria-hidden="true" />
}

/** Organized, airy Bento-card presentation of all compatibility results, traits, tokens, and forecasts. */
export function ResultCardsGrid({ details }: { details: LoveResultDetails }) {
  const [filled, setFilled] = useState(false)

  useEffect(() => {
    const raf = requestAnimationFrame(() => setFilled(true))
    return () => cancelAnimationFrame(raf)
  }, [])

  const {
    personalitySummary,
    personalityTraits,
    breakdown,
    luckyColor,
    luckyDay,
    luckySymbol,
    predictions,
    energies,
    timeline,
  } = details

  const SymbolIcon = SYMBOL_ICONS[luckySymbol.key]
  const [travelTitle, travelSubtext] = predictions.travelDestination.split(' — ')

  return (
    <section
      id="result-details"
      aria-labelledby="result-grid-heading"
      className="bg-surface-soft/55 py-12 sm:py-16"
    >
      <div className={CONTAINER_CLASS}>
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold tracking-[0.12em] text-brand uppercase sm:text-sm">
            Complete Compatibility Report
          </p>
          <h2
            id="result-grid-heading"
            className="mt-2 text-2xl font-bold tracking-tight text-ink sm:text-4xl"
          >
            Your Match Breakdown at a Glance
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-ink-muted sm:text-base">
            Personality traits, love scores, lucky symbols, and future highlights organized cleanly
            in one place.
          </p>
        </div>

        <div className="mt-9 grid gap-5 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {/* 1. Personality Match */}
          <article className={CARD_BASE}>
            <CardHeader
              icon={<Heart className="size-5" aria-hidden="true" />}
              title="Personality Match"
            />
            <p className="text-xs leading-relaxed text-ink-muted sm:text-sm">
              {personalitySummary}
            </p>
            <div className="mt-4 grid gap-2.5 sm:grid-cols-2 md:grid-cols-1">
              {personalityTraits.map((trait) => (
                <div
                  key={trait.name}
                  className="rounded-2xl border border-border-soft bg-surface-page px-4 py-3 transition hover:border-border-badge hover:bg-surface-tint/70"
                >
                  <p className="text-sm font-bold text-brand">{trait.name}</p>
                  <p className="mt-0.5 text-xs leading-5 text-ink-muted">{trait.description}</p>
                </div>
              ))}
            </div>
          </article>

          {/* 2. Compatibility Breakdown */}
          <article className={CARD_BASE}>
            <CardHeader
              icon={<BarChart3 className="size-5" aria-hidden="true" />}
              title="Compatibility Breakdown"
            />
            <div className="flex flex-1 flex-col justify-between space-y-4">
              {breakdown.map((metric) => {
                const Icon = BREAKDOWN_ICONS[metric.key]
                return (
                  <div key={metric.key} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-sm">
                      <span className="inline-flex min-w-0 items-center gap-2 font-semibold text-ink">
                        <Icon className="size-4 shrink-0 text-brand" aria-hidden="true" />
                        <span className="truncate">{metric.label}</span>
                      </span>
                      <AnimatedCounter
                        target={metric.score}
                        className="shrink-0 font-bold text-brand tabular-nums"
                      />
                    </div>

                    <div
                      className="h-2.5 w-full overflow-hidden rounded-full bg-surface-pill"
                      role="progressbar"
                      aria-label={metric.label}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={metric.score}
                    >
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-brand-accent to-brand transition-[width] duration-1000 ease-out"
                        style={{ width: filled ? `${metric.score}%` : '0%' }}
                      />
                    </div>

                    <p className="text-xs leading-5 text-ink-muted">{metric.note}</p>
                  </div>
                )
              })}
            </div>
          </article>

          {/* 3. Relationship Energy Balance */}
          <article className={CARD_BASE}>
            <CardHeader
              icon={<Sparkles className="size-5" aria-hidden="true" />}
              title="Relationship Energy"
            />
            <div className="flex flex-1 flex-col justify-between space-y-4">
              {energies.map((energy) => {
                const Icon = ENERGY_ICONS[energy.key]
                return (
                  <div key={energy.key} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-sm">
                      <span className="inline-flex min-w-0 items-center gap-2 font-semibold text-ink">
                        <Icon className="size-4 shrink-0 text-brand" aria-hidden="true" />
                        <span className="truncate">{energy.label}</span>
                      </span>
                      <AnimatedCounter
                        target={energy.score}
                        className="shrink-0 font-bold text-brand tabular-nums"
                      />
                    </div>

                    <div
                      className="h-2.5 w-full overflow-hidden rounded-full bg-surface-pill"
                      role="progressbar"
                      aria-label={energy.label}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={energy.score}
                    >
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-brand-accent to-brand transition-[width] duration-1000 ease-out"
                        style={{ width: filled ? `${energy.score}%` : '0%' }}
                      />
                    </div>

                    <p className="text-xs leading-5 text-ink-muted">{energy.description}</p>
                  </div>
                )
              })}
            </div>
          </article>

          {/* 4. Lucky Love Color */}
          <article className={CARD_BASE}>
            <CardHeader
              icon={<Palette className="size-5" aria-hidden="true" />}
              title="Lucky Love Color"
            />
            <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-border-soft bg-surface-page p-5 text-center">
              <span
                className="size-16 rounded-full border-4 border-white shadow-md ring-2 ring-border-soft"
                style={{ backgroundColor: luckyColor.hex }}
                aria-label={`Color swatch for ${luckyColor.name}`}
              />
              <p className="mt-4 text-xl font-bold text-ink">{luckyColor.name}</p>
              <p className="mt-1.5 text-sm leading-6 text-ink-muted">{luckyColor.meaning}</p>
            </div>
          </article>

          {/* 5. Lucky Love Day */}
          <article className={CARD_BASE}>
            <CardHeader
              icon={<CalendarHeart className="size-5" aria-hidden="true" />}
              title="Lucky Love Day"
            />
            <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-border-soft bg-surface-page p-5 text-center">
              <span className="grid size-16 place-items-center rounded-full bg-surface-tint text-brand ring-1 ring-border-badge">
                <CalendarHeart className="size-7" aria-hidden="true" />
              </span>
              <p className="mt-4 text-xl font-bold text-ink">{luckyDay.day}</p>
              <p className="mt-1.5 text-sm leading-6 text-ink-muted">{luckyDay.tip}</p>
            </div>
          </article>

          {/* 6. Love Symbol */}
          <article className={CARD_BASE}>
            <CardHeader
              icon={<SymbolIcon className="size-5" aria-hidden="true" />}
              title="Love Symbol"
            />
            <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-border-soft bg-surface-page p-5 text-center">
              <span className="grid size-16 place-items-center rounded-full bg-surface-tint text-brand ring-1 ring-border-badge">
                <SymbolIcon className="size-7" aria-hidden="true" />
              </span>
              <p className="mt-4 text-xl font-bold text-ink">{luckySymbol.name}</p>
              <p className="mt-1.5 text-sm leading-6 text-ink-muted">{luckySymbol.meaning}</p>
            </div>
          </article>

          {/* 7. Long-Term Love Outlook */}
          <article className={CARD_BASE}>
            <CardHeader
              icon={<CalendarRange className="size-5" aria-hidden="true" />}
              title="Long-Term Outlook"
            />
            <div className="space-y-3">
              {[
                { label: '1 Year', text: predictions.outlook.oneYear },
                { label: '5 Years', text: predictions.outlook.fiveYears },
                { label: 'Lifetime', text: predictions.outlook.lifetime },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-2xl border border-border-soft bg-surface-page p-3.5 transition hover:border-border-badge hover:bg-surface-tint/70"
                >
                  <span className="inline-block rounded-full bg-surface-pill px-2.5 py-0.5 text-[11px] font-bold tracking-wide text-brand uppercase">
                    {item.label}
                  </span>
                  <p className="mt-1.5 text-xs leading-5 text-ink-muted sm:text-sm">
                    {item.text}
                  </p>
                </div>
              ))}
            </div>
          </article>

          {/* 8. First Meeting Vibe */}
          <article className={CARD_BASE}>
            <CardHeader
              icon={<Eye className="size-5" aria-hidden="true" />}
              title="First Meeting Vibe"
            />
            <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-border-soft bg-surface-page p-5 text-center">
              <span className="grid size-16 place-items-center rounded-2xl bg-surface-tint text-brand ring-1 ring-border-badge">
                <Eye className="size-7" aria-hidden="true" />
              </span>
              <p className="mt-4 text-base font-bold text-ink">First Spark Energy</p>
              <p className="mt-2 text-sm leading-6 text-ink-muted">
                {predictions.firstMeetingVibe}
              </p>
            </div>
          </article>

          {/* 9. Anniversary Forecast */}
          <article className={CARD_BASE}>
            <CardHeader
              icon={<Gift className="size-5" aria-hidden="true" />}
              title="Anniversary Forecast"
            />
            <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-border-soft bg-surface-page p-5 text-center">
              <span className="grid size-16 place-items-center rounded-2xl bg-surface-tint text-brand ring-1 ring-border-badge">
                <Gift className="size-7" aria-hidden="true" />
              </span>
              <p className="mt-4 text-base font-bold text-ink">Celebration Style</p>
              <p className="mt-2 text-sm leading-6 text-ink-muted">
                {predictions.anniversaryForecast}
              </p>
            </div>
          </article>

          {/* 10. Perfect Travel Destination */}
          <article className={CARD_BASE}>
            <CardHeader
              icon={<Plane className="size-5" aria-hidden="true" />}
              title="Perfect Travel Destination"
            />
            <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-border-soft bg-surface-page p-5 text-center">
              <span className="grid size-16 place-items-center rounded-2xl bg-surface-tint text-brand ring-1 ring-border-badge">
                <Plane className="size-7" aria-hidden="true" />
              </span>
              <p className="mt-4 text-lg font-bold text-ink">{travelTitle}</p>
              {travelSubtext && (
                <p className="mt-1.5 text-sm leading-6 text-ink-muted">{travelSubtext}</p>
              )}
            </div>
          </article>

          {/* 11. Perfect Date Idea */}
          <article className={CARD_BASE}>
            <CardHeader
              icon={<Coffee className="size-5" aria-hidden="true" />}
              title="Perfect Date Idea"
            />
            <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-border-soft bg-surface-page p-5 text-center">
              <span className="grid size-16 place-items-center rounded-2xl bg-surface-tint text-brand ring-1 ring-border-badge">
                <Coffee className="size-7" aria-hidden="true" />
              </span>
              <p className="mt-4 text-base font-bold text-ink">Curated Couple Date</p>
              <p className="mt-2 text-sm leading-6 text-ink-muted">{predictions.dateIdea}</p>
            </div>
          </article>

          {/* 12. Love Spirit Animal */}
          <article className={`${CARD_BASE} bg-gradient-to-br from-white to-surface-tint/70`}>
            <CardHeader
              icon={<HeartHandshake className="size-5" aria-hidden="true" />}
              title="Love Spirit Animal"
            />
            <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-border-badge bg-white/85 p-5 text-center">
              <span className="grid size-16 place-items-center rounded-2xl bg-brand text-white shadow-sm">
                <SpiritAnimalEmblem animalKey={predictions.spiritAnimal.key} />
              </span>
              <span className="mt-3.5 inline-block rounded-full bg-surface-pill px-3 py-0.5 text-xs font-semibold text-brand">
                {predictions.spiritAnimal.tagline}
              </span>
              <p className="mt-2 text-xl font-bold text-ink">{predictions.spiritAnimal.name}</p>
              <p className="mt-1.5 text-sm leading-6 text-ink-muted">
                {predictions.spiritAnimal.description}
              </p>
            </div>
          </article>

          {/* 13. Full-Width Relationship Timeline Card */}
          <article className={`${CARD_BASE} md:col-span-2 lg:col-span-3`}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-surface-tint text-brand ring-1 ring-border-soft">
                  <Clock className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-lg font-bold tracking-tight text-ink sm:text-xl">
                    Relationship Timeline
                  </h3>
                  <p className="text-xs text-ink-muted sm:text-sm">
                    A playful look at how your story could unfold over the years.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {timeline.map((milestone, index) => {
                const Icon = TIMELINE_ICONS[index % TIMELINE_ICONS.length]
                return (
                  <div
                    key={milestone.period}
                    className="flex flex-col rounded-2xl border border-border-soft bg-surface-page p-5 transition hover:border-border-badge hover:bg-surface-tint/60"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand text-white shadow-sm">
                        <Icon className="size-4" aria-hidden="true" />
                      </span>
                      <span className="rounded-full bg-surface-pill px-3 py-1 text-xs font-bold tracking-wide text-brand uppercase">
                        {milestone.period}
                      </span>
                    </div>
                    <h4 className="mt-4 text-base font-bold text-ink">{milestone.title}</h4>
                    <p className="mt-1.5 text-xs leading-6 text-ink-muted sm:text-sm">
                      {milestone.description}
                    </p>
                  </div>
                )
              })}
            </div>
          </article>
        </div>
      </div>
    </section>
  )
}
