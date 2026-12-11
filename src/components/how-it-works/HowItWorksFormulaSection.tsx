import { ArrowUpDown, CheckCircle2, Hash } from 'lucide-react'
import { Section } from '@/components/ui/Section'

const PROCESS_STEPS = [
  {
    title: 'Step 1: Clean the Names',
    description:
      "The love name fields are normalized, meaning that it doesn't matter if they are in capital letters or have accents or extra spaces.",
    Icon: CheckCircle2,
  },
  {
    title: 'Step 2: Sort Alphabetically',
    description:
      'The names are both set in fixed order; if they appear in the same order as Alex + Jamie and Jamie + Alex, they are considered the same pair.',
    Icon: ArrowUpDown,
  },
  {
    title: 'Step 3: Generate the Score',
    description:
      'Our love generator runs a repeatable text hash and turns its value into a love percentage from 0-100%.',
    Icon: Hash,
  },
] as const

const COMBINATIONS = [
  { label: 'Combination 1', pair: 'Alex + Jamie', score: '72%' },
  { label: 'Combination 2', pair: 'Jamie + Alex', score: '72%' },
] as const

/** Fold 4 split section explaining deterministic name normalization and repeatable hashing. */
export function HowItWorksFormulaSection() {
  return (
    <Section
      id="formula-details"
      tag="LOVE RESULT CALCULATION"
      title="How is Your Love Calculator Result Calculated?"
      subtitle="Our love calculator calculates by name and orders both names first, so swapping who goes first never changes your love percentage."
    >
      <div className="grid gap-6 lg:grid-cols-2 lg:items-stretch">
        <article className="flex flex-col rounded-[24px] border border-border-soft bg-surface-card p-6 shadow-card sm:p-8">
          <h3 className="text-lg font-bold text-ink sm:text-xl">The Love Calculator Process</h3>

          <div className="mt-5 divide-y divide-border-soft">
            {PROCESS_STEPS.map(({ title, description, Icon }) => (
              <div key={title} className="flex items-start gap-4 py-4 first:pt-1 last:pb-1">
                <span className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface-pill text-brand">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h4 className="text-base font-bold text-ink sm:text-[1.0625rem]">{title}</h4>
                  <p className="mt-1 text-sm leading-relaxed text-ink-muted">{description}</p>
                </div>
              </div>
            ))}
          </div>
        </article>

        <article className="flex flex-col justify-between rounded-[24px] border border-border-soft bg-surface-card p-6 shadow-card sm:p-8">
          <div>
            <h3 className="text-lg font-bold text-ink sm:text-xl">
              Example: Same Names, Same Score
            </h3>

            <div className="mt-5 grid gap-4">
              {COMBINATIONS.map((item) => (
                <div
                  key={item.label}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border-soft bg-surface-tint px-5 py-4"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
                      {item.label}
                    </p>
                    <p className="mt-1 text-base font-bold text-ink sm:text-lg">{item.pair}</p>
                  </div>
                  <span className="text-2xl font-extrabold tracking-tight text-brand sm:text-3xl">
                    {item.score}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <p className="mt-5 text-sm font-medium text-ink-muted">
            Illustrative example using the same mode.
          </p>
        </article>
      </div>
    </Section>
  )
}
