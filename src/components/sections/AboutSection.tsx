import { HeartIcon } from '@/components/icons/HeartIcon'
import { Section } from '@/components/ui/Section'
import { ABOUT_FEATURES } from '@/data/content'

export function AboutSection() {
  return (
    <Section
      id="about"
      tag="ABOUT OUR LOVE CALCULATOR"
      title="About Our Free Love Calculator"
      subtitle="Made for fun, curiosity, and a few good laughs, check your love percentage without sharing anything personal."
    >
      <div className="grid gap-5 md:grid-cols-3">
        {ABOUT_FEATURES.map(({ title, text }) => (
          <article
            key={title}
            className="rounded-3xl border border-border-soft bg-surface-card p-6 shadow-card transition hover:-translate-y-0.5 sm:p-7"
          >
            <span className="grid size-11 place-items-center rounded-xl bg-surface-badge text-brand">
              <HeartIcon className="size-5" />
            </span>
            <h3 className="mt-4 text-xl font-bold text-ink">{title}</h3>
            <p className="mt-2 text-sm leading-6 text-ink-muted sm:text-base sm:leading-7">
              {text}
            </p>
          </article>
        ))}
      </div>
    </Section>
  )
}
