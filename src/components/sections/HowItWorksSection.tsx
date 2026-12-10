import { Fragment } from 'react'
import { FeatureIcon } from '@/components/icons/FeatureIcon'
import { Section } from '@/components/ui/Section'
import { HOW_IT_WORKS_STEPS } from '@/data/content'

export function HowItWorksSection() {
  return (
    <Section
      id="how"
      tag="How Does This Love Calculator Work?"
      title="How Does Our Love Calculator Work?"
      subtitle="Get Your Love Percentage In Three Simple Steps. No Waiting, no sign-up required."
    >
      <div className="flex flex-col items-stretch gap-4 md:flex-row md:items-center md:gap-3 lg:gap-5">
        {HOW_IT_WORKS_STEPS.map(({ step, title, text, icon }, index) => (
          <Fragment key={title}>
            <article className="min-w-0 flex-1 rounded-3xl border border-border-soft bg-surface-card p-6 shadow-card transition hover:-translate-y-0.5 sm:p-7">
              <div className="flex items-center justify-between gap-3">
                <span className="grid size-12 place-items-center rounded-2xl bg-surface-badge text-brand">
                  <FeatureIcon name={icon} className="size-6" />
                </span>
                <span className="rounded-full bg-surface-tint px-3 py-1 text-xs font-bold tracking-wide text-brand uppercase">
                  {step}
                </span>
              </div>
              <h3 className="mt-5 text-xl font-bold text-ink">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-ink-muted sm:text-base sm:leading-7">
                {text}
              </p>
            </article>

            {index < HOW_IT_WORKS_STEPS.length - 1 && (
              <div
                aria-hidden="true"
                className="flex shrink-0 items-center justify-center text-brand-flourish"
              >
                <span className="grid size-9 place-items-center rounded-full border border-border-soft bg-surface-card text-lg font-semibold shadow-sm md:hidden">
                  ↓
                </span>
                <span className="hidden size-10 place-items-center rounded-full border border-border-soft bg-surface-card text-lg font-semibold shadow-sm md:grid">
                  →
                </span>
              </div>
            )}
          </Fragment>
        ))}
      </div>
    </Section>
  )
}
