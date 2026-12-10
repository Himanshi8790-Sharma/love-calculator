import { Compass, Gift, Heart, Sparkles } from 'lucide-react'
import { Section } from '@/components/ui/Section'
import type { TimelineMilestone } from '@/lib/resultDetails'

const MILESTONE_ICONS = [Sparkles, Compass, Gift, Heart] as const

type RelationshipTimelineSectionProps = {
  timeline: TimelineMilestone[]
}

export function RelationshipTimelineSection({
  timeline,
}: RelationshipTimelineSectionProps) {
  return (
    <Section
      id="relationship-timeline"
      tag="Chapter by Chapter"
      title="Relationship Timeline"
      subtitle="A playful look at how your story could unfold over the years."
    >
      <div className="relative">
        {/* Connecting line on desktop */}
        <div
          aria-hidden="true"
          className="absolute top-12 right-12 left-12 hidden h-0.5 bg-border-soft lg:block"
        />

        <div className="relative grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {timeline.map((milestone, index) => {
            const Icon = MILESTONE_ICONS[index % MILESTONE_ICONS.length]
            return (
              <article
                key={milestone.period}
                className="relative min-w-0 rounded-3xl border border-border-soft bg-surface-card p-6 shadow-card transition hover:-translate-y-0.5"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="relative z-10 grid size-12 shrink-0 place-items-center rounded-2xl bg-brand text-white shadow-sm">
                    <Icon className="size-5" />
                  </span>
                  <span className="rounded-full bg-surface-tint px-3.5 py-1 text-xs font-bold tracking-wide text-brand uppercase">
                    {milestone.period}
                  </span>
                </div>
                <h3 className="mt-5 text-lg font-bold text-ink">{milestone.title}</h3>
                <p className="mt-2 text-sm leading-6 text-ink-muted">{milestone.description}</p>
              </article>
            )
          })}
        </div>
      </div>
    </Section>
  )
}
