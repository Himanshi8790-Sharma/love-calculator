import { Section } from '@/components/ui/Section'
import { FAQ_ITEMS } from '@/data/content'

export function FaqSection() {
  return (
    <div className="bg-surface-soft mb-15">
      <Section id="faq" tag="GOOD TO KNOW LOVE CALCULATOR" title="Frequently Asked Questions">
        <div className="mx-auto max-w-3xl space-y-3">
          {FAQ_ITEMS.map(({ question, answer }) => (
            <details
              key={question}
              className="group rounded-2xl border border-border-soft bg-surface-card px-5 shadow-sm"
            >
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 py-4 font-semibold text-ink">
                <span>{question}</span>
                <span
                  aria-hidden="true"
                  className="text-brand transition-transform group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <p className="pb-5 text-sm leading-6 text-ink-muted sm:text-base">{answer}</p>
            </details>
          ))}
        </div>
      </Section>
    </div>
  )
}
