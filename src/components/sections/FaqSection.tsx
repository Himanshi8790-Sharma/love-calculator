import { Section } from '@/components/ui/Section'
import { FAQ_ITEMS } from '@/data/content'

type FaqItem = {
  readonly question: string
  readonly answer: string
}

type FaqSectionProps = {
  items?: readonly FaqItem[]
  tag?: string
  title?: string
  subtitle?: string
  background?: 'soft' | 'page'
}

export function FaqSection({
  items = FAQ_ITEMS,
  tag = 'GOOD TO KNOW LOVE CALCULATOR',
  title = 'Frequently Asked Questions',
  subtitle,
  background = 'soft',
}: FaqSectionProps) {
  const inner = (
    <Section id="faq" tag={tag} title={title} subtitle={subtitle}>
      <div className="mx-auto max-w-3xl space-y-3">
        {items.map(({ question, answer }) => (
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
  )

  return background === 'soft' ? <div className="bg-surface-soft mb-15">{inner}</div> : inner
}
