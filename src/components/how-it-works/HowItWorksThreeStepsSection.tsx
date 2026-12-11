import { Calculator, Heart, Users } from 'lucide-react'
import { Section } from '@/components/ui/Section'

const THREE_STEPS = [
  {
    number: '01',
    title: 'Step 1: Enter Two Names',
    description: "Type your name and your partner's name into our love calculator.",
    Icon: Users,
  },
  {
    number: '02',
    title: 'Step 2: Process the Names',
    description:
      'Our love calculator cleans and sorts both names, then runs them through its calculation method.',
    Icon: Calculator,
  },
  {
    number: '03',
    title: 'Step 3: Get Your Result',
    description:
      'See your playful love percentage and a fun soulmate message from our love calculator.',
    Icon: Heart,
  },
] as const

/** Fold 2 three-step walkthrough grid for the How It Works page. */
export function HowItWorksThreeStepsSection() {
  return (
    <Section
      id="three-steps"
      tag="THREE STEPS OF LOVE CALCULATOR"
      title="How Does The Love Calculator Work?"
      subtitle="Check any two names in three simple and quick steps with our free love calculator. No account or sign-up needed."
    >
      <div className="grid gap-5 md:grid-cols-3">
        {THREE_STEPS.map(({ number, title, description, Icon }) => (
          <article
            key={number}
            className="flex flex-col rounded-[24px] border border-border-soft bg-surface-card p-6 shadow-card transition hover:-translate-y-0.5 sm:p-7"
          >
            <span className="inline-flex w-fit items-center justify-center rounded-full bg-surface-pill px-3 py-1 text-xs font-bold tracking-wide text-brand">
              {number}
            </span>

            <span className="mt-5 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-surface-tint text-brand">
              <Icon className="h-6 w-6" aria-hidden="true" />
            </span>

            <h3 className="mt-5 text-lg font-bold text-ink sm:text-xl">{title}</h3>
            <p className="mt-2.5 text-sm leading-relaxed text-ink-muted sm:text-[0.9375rem]">
              {description}
            </p>
          </article>
        ))}
      </div>
    </Section>
  )
}
