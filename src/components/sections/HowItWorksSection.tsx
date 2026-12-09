import { Section } from '@/components/ui/Section'
import { HOW_IT_WORKS_STEPS } from '@/data/content'

export function HowItWorksSection() {
  return (
    <Section id="how" tag="A little love science" title="How Does the Love Calculator Work?">
      <div className="grid gap-4 md:grid-cols-3">
        {HOW_IT_WORKS_STEPS.map(({ title, text }, index) => (
          <article key={title} className="rounded-3xl border border-[#eed8e0] bg-white p-7">
            <span className="grid size-10 place-items-center rounded-full bg-[#fae5ed] font-bold text-[#861b41]">
              0{index + 1}
            </span>
            <h3 className="mt-4 font-serif text-2xl">{title}</h3>
            <p className="mt-2 leading-7 text-[#674354]">{text}</p>
          </article>
        ))}
      </div>
    </Section>
  )
}
