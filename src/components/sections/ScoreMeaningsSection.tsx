import { Section } from '@/components/ui/Section'
import { LOVE_SCORE_BANDS } from '@/data/content'

export function ScoreMeaningsSection() {
  return (
    <div className="bg-[#fcecf2]">
      <Section
        id="meaning"
        tag="Decode your score"
        title="What Does Your Love Percentage Mean?"
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {LOVE_SCORE_BANDS.map(({ range, label }) => (
            <div key={range} className="rounded-3xl bg-white p-6 text-center">
              <p className="font-serif text-3xl text-[#861b41]">{range}</p>
              <p className="mt-2 font-semibold">{label}</p>
            </div>
          ))}
        </div>
        <p className="mt-6 text-center text-[#674354]">
          These labels are for entertainment, not relationship advice.
        </p>
      </Section>
    </div>
  )
}
