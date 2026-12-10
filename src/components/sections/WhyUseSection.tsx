import { FeatureIcon } from '@/components/icons/FeatureIcon'
import { Section } from '@/components/ui/Section'
import { WHY_USE_FEATURES } from '@/data/content'

export function WhyUseSection() {
  return (
    <div className="bg-surface-soft">
      <Section
        id="features"
        tag="Why Choose Us?"
        title="Why Choose Our Love Calculator?"
        subtitle="Discover why our love calculator is a quick, private, and fun way to check your love percentage anytime."
      >
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {WHY_USE_FEATURES.map(({ title, text, icon }) => (
            <article
              key={title}
              className="rounded-3xl border border-border-soft bg-surface-card p-6 shadow-card transition hover:-translate-y-0.5 sm:p-7"
            >
              <span className="grid size-11 place-items-center rounded-xl bg-surface-badge text-brand">
                <FeatureIcon name={icon} className="size-5" />
              </span>
              <h3 className="mt-5 text-lg font-bold text-ink sm:text-xl">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-ink-muted sm:text-base sm:leading-7">
                {text}
              </p>
            </article>
          ))}
        </div>
      </Section>
    </div>
  )
}
