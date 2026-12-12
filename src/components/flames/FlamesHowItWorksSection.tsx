import { PenLine, Scissors, Sparkles } from 'lucide-react'
import { Section } from '@/components/ui/Section'

const GAME_STEPS = [
  {
    number: '01',
    title: 'Write Down Both Names',
    description: 'First, clean both names to letters A–Z with no spaces or punctuation.',
    Icon: PenLine,
  },
  {
    number: '02',
    title: 'Cancel Matching Letters',
    description: 'Mark matching letters in both names, one pair at a time, just like in a love generator.',
    Icon: Scissors,
  },
  {
    number: '03',
    title: 'Count Around F-L-A-M-E-S',
    description:
      'Remove letters clockwise using the remaining letter count until one FLAMES result remains—the answer to your true love calculator soulmate game.',
    Icon: Sparkles,
  },
] as const

/** Fold 3 three-step explanation of how the classic FLAMES game works. */
export function FlamesHowItWorksSection() {
  return (
    <div className="bg-surface-soft">
      <Section
        id="flames-how-it-works"
        tag="Classic FLAMES Game Rules"
        title="How Does the FLAMES Love Calculator Work?"
        subtitle="The love calculator is a fun three-step reveal based on the popular notebook game."
      >
        <div className="grid gap-5 md:grid-cols-3">
          {GAME_STEPS.map(({ number, title, description, Icon }) => (
            <article
              key={number}
              className="flex flex-col rounded-[24px] border border-border-soft bg-surface-card p-6 shadow-card transition hover:-translate-y-0.5 sm:p-7"
            >
              <span className="inline-flex w-fit items-center rounded-full bg-surface-pill px-3 py-1 text-xs font-bold text-brand">
                Step {number}
              </span>
              <span className="mt-5 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-surface-tint text-brand">
                <Icon className="h-6 w-6" aria-hidden="true" />
              </span>
              <h3 className="mt-5 text-lg font-bold text-ink sm:text-xl">{title}</h3>
              <p className="mt-2.5 text-sm leading-relaxed text-ink-muted">{description}</p>
            </article>
          ))}
        </div>
      </Section>
    </div>
  )
}
