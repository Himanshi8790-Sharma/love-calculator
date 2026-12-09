import { Section } from '@/components/ui/Section'
import { FAQ_ITEMS } from '@/data/content'

export function FaqSection() {
  return (
    <Section id="faq" tag="Good to know" title="Frequently Asked Questions">
      <div className="mx-auto max-w-3xl space-y-3">
        {FAQ_ITEMS.map(({ question, answer }) => (
          <details
            key={question}
            className="rounded-2xl border border-[#eed8e0] bg-white px-5"
          >
            <summary className="min-h-11 cursor-pointer py-4 font-semibold">
              {question}
            </summary>
            <p className="pb-5 text-[#674354]">{answer}</p>
          </details>
        ))}
      </div>
    </Section>
  )
}
