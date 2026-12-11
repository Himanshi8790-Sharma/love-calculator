import Link from 'next/link'
import { ArrowRight, Gem, Heart, HeartHandshake, Users } from 'lucide-react'
import { Section } from '@/components/ui/Section'

const LOVE_MODES = [
  {
    name: 'Crush',
    description: 'Check a playful match with your crush.',
    href: '/calculator?mode=crush',
    Icon: Heart,
  },
  {
    name: 'Dating',
    description: 'Explore your dating name match.',
    href: '/calculator?mode=dating',
    Icon: HeartHandshake,
  },
  {
    name: 'Marriage',
    description: 'Discover a playful marriage match.',
    href: '/calculator?mode=marriage',
    Icon: Gem,
  },
  {
    name: 'Friends',
    description: 'Check your friendship name match.',
    href: '/calculator?mode=friendship',
    Icon: Users,
  },
] as const

/** Fold 5 four-card showcase for LoveMeter calculation modes. */
export function HowItWorksModesSection() {
  return (
    <div className="bg-surface-soft">
      <Section
        id="calculator-modes"
        tag="Calculation Modes"
        title="Love Calculator Modes"
        subtitle="Select the relationship lens that fits best before running your name comparison."
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {LOVE_MODES.map(({ name, description, href, Icon }) => (
            <article
              key={name}
              className="flex flex-col justify-between rounded-[24px] border border-border-soft bg-surface-card p-6 shadow-card transition hover:-translate-y-0.5"
            >
              <div>
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-surface-pill text-brand">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>

                <h3 className="mt-5 text-lg font-bold text-ink">{name}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">{description}</p>
              </div>

              <Link
                href={href}
                className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-brand transition hover:text-brand-hover"
              >
                <span>Explore mode</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </article>
          ))}
        </div>
      </Section>
    </div>
  )
}
