import { Heart, ShieldCheck, Smile, Sparkles } from 'lucide-react'
import { Section } from '@/components/ui/Section'

const MISSION_VALUES = [
  {
    title: 'Joyful Simplicity',
    description:
      'Clean layouts, friendly typography, and fast checks that feel effortless on every screen size.',
    Icon: Sparkles,
  },
  {
    title: 'Privacy First',
    description:
      'Everything calculates locally in your browser session—names are never stored, logged, or shared.',
    Icon: ShieldCheck,
  },
  {
    title: 'Honest Entertainment',
    description:
      'Designed transparently as a playful icebreaker for smiles, date nights, and lighthearted moments.',
    Icon: Heart,
  },
  {
    title: 'Made for Everyone',
    description:
      'Thoughtfully crafted modes for crushes, couples, marriages, best friends, zodiac signs, and FLAMES.',
    Icon: Smile,
  },
] as const

/** Fold 3 Mission & Values four-card desktop row section. */
export function AboutMissionValuesSection() {
  return (
    <div className="bg-surface-soft">
      <Section
        id="mission-values"
        tag="Mission & Values"
        title="What Guides Everything We Build"
        subtitle="Four core values keep LoveMeter warm, respectful, and fun for every visitor."
      >
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {MISSION_VALUES.map(({ title, description, Icon }) => (
            <article
              key={title}
              className="flex min-w-0 flex-col rounded-[24px] border border-border-soft bg-surface-card p-6 shadow-card transition hover:-translate-y-0.5"
            >
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-surface-pill text-brand">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mt-5 text-lg font-bold text-ink">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">{description}</p>
            </article>
          ))}
        </div>
      </Section>
    </div>
  )
}
