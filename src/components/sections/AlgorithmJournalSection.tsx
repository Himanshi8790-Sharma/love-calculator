import { FeatureIcon } from '@/components/icons/FeatureIcon'
import { Section } from '@/components/ui/Section'
import { FORMULA_GUIDE_ITEMS } from '@/data/content'

export function AlgorithmJournalSection() {
  return (
    <Section
      id="blog"
      tag="LEARN MORE"
      title="How Does Love Calculator Calculate a Score?"
      subtitle="Take a closer look at the name formula that turns two names into your love percentages."
    >
      <div className="mx-auto w-full max-w-[1168px] rounded-[28px] border border-border-soft bg-surface-soft/70 p-4 sm:p-7">
        <div className="space-y-4 sm:space-y-5">
          {FORMULA_GUIDE_ITEMS.map(({ icon, title, paragraphs }) => (
            <article
              key={title}
              className="rounded-2xl border border-border-soft bg-surface-card p-5 shadow-card sm:p-8"
            >
              <div className="flex items-start gap-3.5 sm:gap-4">
                <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-xl bg-surface-badge text-brand">
                  <FeatureIcon name={icon} className="size-4" />
                </span>
                <div className="min-w-0">
                  <h3 className="text-base font-bold text-ink sm:text-lg">{title}</h3>
                  <div className="mt-3 space-y-2.5 text-sm leading-6 text-ink-muted sm:text-base sm:leading-7">
                    {paragraphs.map((paragraph) => (
                      <p key={paragraph}>{paragraph}</p>
                    ))}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </Section>
  )
}
