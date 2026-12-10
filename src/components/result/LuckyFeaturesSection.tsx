import {
  CalendarHeart,
  Compass,
  Feather,
  Infinity as InfinityIcon,
  Moon,
  Palette,
  Sparkles,
  Sun,
} from 'lucide-react'
import { Section } from '@/components/ui/Section'
import type { LuckyColor, LuckySymbol } from '@/lib/resultDetails'

const SYMBOL_ICONS = {
  infinity: InfinityIcon,
  sparkle: Sparkles,
  compass: Compass,
  sun: Sun,
  moon: Moon,
  feather: Feather,
} as const

type LuckyFeaturesSectionProps = {
  luckyColor: LuckyColor
  luckyDay: { day: string; tip: string }
  luckySymbol: LuckySymbol
}

export function LuckyFeaturesSection({
  luckyColor,
  luckyDay,
  luckySymbol,
}: LuckyFeaturesSectionProps) {
  const SymbolIcon = SYMBOL_ICONS[luckySymbol.key]

  return (
    <div className="bg-surface-soft">
      <Section
        id="lucky-features"
        tag="Cosmic Little Details"
        title="Lucky Love Features"
        subtitle="Playful tokens inspired by the harmony between your names."
      >
        <div className="grid gap-5 md:grid-cols-3">
          {/* Lucky Love Color */}
          <article className="min-w-0 rounded-3xl border border-border-soft bg-surface-card p-6 shadow-card transition hover:-translate-y-0.5 sm:p-7">
            <div className="flex items-center justify-between gap-3">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-surface-badge text-brand">
                <Palette className="size-5" />
              </span>
              <span
                className="size-10 shrink-0 rounded-full border-2 border-white shadow-sm ring-1 ring-border-soft"
                style={{ backgroundColor: luckyColor.hex }}
                aria-label={`Color swatch for ${luckyColor.name}`}
              />
            </div>
            <p className="mt-5 text-xs font-bold tracking-wider text-brand uppercase">
              Lucky Love Color
            </p>
            <h3 className="mt-1 text-xl font-bold text-ink">{luckyColor.name}</h3>
            <p className="mt-2 text-sm leading-6 text-ink-muted">{luckyColor.meaning}</p>
          </article>

          {/* Lucky Love Day */}
          <article className="min-w-0 rounded-3xl border border-border-soft bg-surface-card p-6 shadow-card transition hover:-translate-y-0.5 sm:p-7">
            <span className="grid size-11 place-items-center rounded-xl bg-surface-badge text-brand">
              <CalendarHeart className="size-5" />
            </span>
            <p className="mt-5 text-xs font-bold tracking-wider text-brand uppercase">
              Lucky Love Day
            </p>
            <h3 className="mt-1 text-xl font-bold text-ink">{luckyDay.day}</h3>
            <p className="mt-2 text-sm leading-6 text-ink-muted">{luckyDay.tip}</p>
          </article>

          {/* Love Symbol */}
          <article className="min-w-0 rounded-3xl border border-border-soft bg-surface-card p-6 shadow-card transition hover:-translate-y-0.5 sm:p-7">
            <span className="grid size-11 place-items-center rounded-xl bg-surface-badge text-brand">
              <SymbolIcon className="size-5" />
            </span>
            <p className="mt-5 text-xs font-bold tracking-wider text-brand uppercase">
              Love Symbol
            </p>
            <h3 className="mt-1 text-xl font-bold text-ink">{luckySymbol.name}</h3>
            <p className="mt-2 text-sm leading-6 text-ink-muted">{luckySymbol.meaning}</p>
          </article>
        </div>
      </Section>
    </div>
  )
}
