import {
  Bird,
  CalendarRange,
  Coffee,
  Eye,
  Gift,
  HeartHandshake,
  PawPrint,
  Plane,
  Sparkles,
} from 'lucide-react'
import { Section } from '@/components/ui/Section'
import type { LoveResultDetails } from '@/lib/resultDetails'

type LovePredictionsSectionProps = {
  predictions: LoveResultDetails['predictions']
}

function SpiritAnimalBadge({ animalKey }: { animalKey: LoveResultDetails['predictions']['spiritAnimal']['key'] }) {
  if (animalKey === 'swan' || animalKey === 'owl') {
    return <Bird className="size-6" />
  }
  if (animalKey === 'butterfly') {
    return <Sparkles className="size-6" />
  }
  return <PawPrint className="size-6" />
}

export function LovePredictionsSection({ predictions }: LovePredictionsSectionProps) {
  const { outlook, firstMeetingVibe, anniversaryForecast, travelDestination, dateIdea, spiritAnimal } =
    predictions

  return (
    <Section
      id="love-predictions"
      tag="Playful Forecasts"
      title="Love Predictions"
      subtitle="A lighthearted peek at your vibe, dream getaway, and future moments together."
    >
      <div className="space-y-5">
        {/* Long-Term Love Outlook (1 Year, 5 Years, Lifetime) */}
        <article className="min-w-0 rounded-3xl border border-border-soft bg-surface-card p-6 shadow-card sm:p-8">
          <div className="flex items-center gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-surface-badge text-brand">
              <CalendarRange className="size-5" />
            </span>
            <div>
              <p className="text-xs font-bold tracking-wider text-brand uppercase">
                Future Horizon
              </p>
              <h3 className="text-xl font-bold text-ink">Long-Term Love Outlook</h3>
            </div>
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {[
              { label: '1 Year', text: outlook.oneYear },
              { label: '5 Years', text: outlook.fiveYears },
              { label: 'Lifetime', text: outlook.lifetime },
            ].map((item) => (
              <div
                key={item.label}
                className="min-w-0 rounded-2xl border border-border-soft bg-surface-input p-4"
              >
                <span className="inline-block rounded-full bg-surface-badge px-3 py-1 text-xs font-bold text-brand">
                  {item.label}
                </span>
                <p className="mt-2.5 text-sm leading-6 text-ink-muted">{item.text}</p>
              </div>
            ))}
          </div>
        </article>

        {/* First Meeting Vibe, Anniversary Forecast, Travel Destination, Date Idea */}
        <div className="grid gap-5 sm:grid-cols-2">
          <article className="min-w-0 rounded-3xl border border-border-soft bg-surface-card p-6 shadow-card">
            <span className="grid size-11 place-items-center rounded-xl bg-surface-badge text-brand">
              <Eye className="size-5" />
            </span>
            <h3 className="mt-4 text-lg font-bold text-ink">First Meeting Vibe</h3>
            <p className="mt-2 text-sm leading-6 text-ink-muted sm:text-base">
              {firstMeetingVibe}
            </p>
          </article>

          <article className="min-w-0 rounded-3xl border border-border-soft bg-surface-card p-6 shadow-card">
            <span className="grid size-11 place-items-center rounded-xl bg-surface-badge text-brand">
              <Gift className="size-5" />
            </span>
            <h3 className="mt-4 text-lg font-bold text-ink">Anniversary Forecast</h3>
            <p className="mt-2 text-sm leading-6 text-ink-muted sm:text-base">
              {anniversaryForecast}
            </p>
          </article>

          <article className="min-w-0 rounded-3xl border border-border-soft bg-surface-card p-6 shadow-card">
            <span className="grid size-11 place-items-center rounded-xl bg-surface-badge text-brand">
              <Plane className="size-5" />
            </span>
            <h3 className="mt-4 text-lg font-bold text-ink">Perfect Travel Destination</h3>
            <p className="mt-2 text-sm leading-6 text-ink-muted sm:text-base">
              {travelDestination}
            </p>
          </article>

          <article className="min-w-0 rounded-3xl border border-border-soft bg-surface-card p-6 shadow-card">
            <span className="grid size-11 place-items-center rounded-xl bg-surface-badge text-brand">
              <Coffee className="size-5" />
            </span>
            <h3 className="mt-4 text-lg font-bold text-ink">Perfect Date Idea</h3>
            <p className="mt-2 text-sm leading-6 text-ink-muted sm:text-base">{dateIdea}</p>
          </article>
        </div>

        {/* Love Spirit Animal */}
        <article className="min-w-0 rounded-3xl border border-border-soft bg-surface-tint p-6 shadow-card sm:p-8">
          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-6">
            <div className="grid size-16 shrink-0 place-items-center rounded-2xl bg-brand text-white shadow-sm">
              <SpiritAnimalBadge animalKey={spiritAnimal.key} />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-brand uppercase">
                  <HeartHandshake className="size-4" /> Love Spirit Animal
                </span>
                <span className="rounded-full bg-white px-3 py-0.5 text-xs font-semibold text-brand">
                  {spiritAnimal.tagline}
                </span>
              </div>
              <h3 className="mt-1.5 text-2xl font-bold text-ink">{spiritAnimal.name}</h3>
              <p className="mt-2 text-sm leading-6 text-ink-muted sm:text-base">
                {spiritAnimal.description}
              </p>
            </div>
          </div>
        </article>
      </div>
    </Section>
  )
}
