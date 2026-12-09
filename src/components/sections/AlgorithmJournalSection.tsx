import { Section } from '@/components/ui/Section'

export function AlgorithmJournalSection() {
  return (
    <div className="bg-[#fcecf2]">
      <Section id="blog" tag="The LoveMeter journal" title="How Is the Score Calculated?">
        <p className="mx-auto max-w-2xl text-center leading-8 text-[#674354]">
          We standardize capitalization and spacing, sort the two names, and use a simple
          text hash to map the pair to a number from 0 to 100. Swapping the names won’t
          change the score. The number doesn’t measure feelings, personality, or real
          compatibility.
        </p>
      </Section>
    </div>
  )
}
