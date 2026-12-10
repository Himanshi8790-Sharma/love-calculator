import { Section } from '@/components/ui/Section'
import { LOVE_SCORE_BANDS } from '@/data/content'

export function ScoreMeaningsSection() {
  return (
    <div className="bg-surface-soft">
      <Section
        id="meaning"
        tag="DECODE YOUR SCORE"
        title="What Does Your Love Percentage Score Mean?"
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {LOVE_SCORE_BANDS.map(({ range, label }) => (
            <div
              key={range}
              className="rounded-3xl border border-white/80 bg-surface-card p-6 text-center shadow-card transition hover:-translate-y-0.5"
            >
              <p className="text-3xl font-bold tracking-tight text-brand">{range}</p>
              <p className="mt-2 font-semibold text-ink">{label}</p>
            </div>
          ))}
        </div>
        <p className="mt-6 text-center text-sm text-ink-muted sm:text-base">
          Your Love Calculator Result is Just For Fun, not relationship advice
        </p>
      </Section>
    </div>
  )
}
