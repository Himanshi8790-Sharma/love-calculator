import { Compass, Heart, Smile, Sparkles } from 'lucide-react'
import { Section } from '@/components/ui/Section'
import type { PersonalityTrait } from '@/lib/resultDetails'

const TRAIT_ICONS = [Heart, Compass, Smile, Sparkles] as const

type PersonalityMatchSectionProps = {
  summary: string
  traits: PersonalityTrait[]
}

export function PersonalityMatchSection({
  summary,
  traits,
}: PersonalityMatchSectionProps) {
  return (
    <div className="bg-surface-soft">
      <Section
        id="personality-match"
        tag="Couple Chemistry"
        title="Personality Match"
        subtitle={summary}
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {traits.map((trait, index) => {
            const Icon = TRAIT_ICONS[index % TRAIT_ICONS.length]
            return (
              <article
                key={trait.name}
                className="min-w-0 rounded-3xl border border-border-soft bg-surface-card p-6 shadow-card transition hover:-translate-y-0.5"
              >
                <div className="flex items-center gap-3">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-surface-badge text-brand">
                    <Icon className="size-5" />
                  </span>
                  <h3 className="text-lg font-bold text-ink">{trait.name}</h3>
                </div>
                <p className="mt-3 text-sm leading-6 text-ink-muted">{trait.description}</p>
              </article>
            )
          })}
        </div>
      </Section>
    </div>
  )
}
