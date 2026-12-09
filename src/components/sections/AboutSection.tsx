import { HeartIcon } from '@/components/icons/HeartIcon'
import { Section } from '@/components/ui/Section'
import { ABOUT_FEATURES } from '@/data/content'

export function AboutSection() {
  return (
    <Section id="about" tag="About LoveMeter" title="A Little Fun, No Strings Attached">
      <div className="grid gap-4 md:grid-cols-3">
        {ABOUT_FEATURES.map(({ title, text }) => (
          <article key={title} className="rounded-3xl border border-[#eed8e0] bg-white p-7">
            <HeartIcon className="size-6 text-[#861b41]" />
            <h3 className="mt-4 font-serif text-2xl">{title}</h3>
            <p className="mt-2 text-[#674354]">{text}</p>
          </article>
        ))}
      </div>
    </Section>
  )
}
