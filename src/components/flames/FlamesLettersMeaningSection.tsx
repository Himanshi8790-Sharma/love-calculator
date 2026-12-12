import { Flame, Heart, HeartHandshake, Smile, Sparkles, Users } from 'lucide-react'
import { Section } from '@/components/ui/Section'
import { FLAMES_OUTCOMES, type FlamesLetter } from '@/lib/flames'

const CARD_META: Record<
  FlamesLetter,
  {
    shortDesc: string
    label: string
    cardClass: string
    letterClass: string
    Icon: typeof Heart
  }
> = {
  F: {
    shortDesc: 'A friendly connection.',
    label: 'Friends',
    cardClass: 'border-[#d3e4f4] bg-[#f4f9ff]',
    letterClass: 'text-[#2563a8]',
    Icon: Users,
  },
  L: {
    shortDesc: 'A playful romantic match.',
    label: 'Love',
    cardClass: 'border-[#f1d1dd] bg-[#fff4f8]',
    letterClass: 'text-[#861b41]',
    Icon: Heart,
  },
  A: {
    shortDesc: 'A caring connection.',
    label: 'Affection',
    cardClass: 'border-[#f2dec2] bg-[#fff9f0]',
    letterClass: 'text-[#a15516]',
    Icon: Sparkles,
  },
  M: {
    shortDesc: 'A traditional marriage match.',
    label: 'Marriage',
    cardClass: 'border-[#e6d1eb] bg-[#fcf4fc]',
    letterClass: 'text-[#7b2575]',
    Icon: HeartHandshake,
  },
  E: {
    shortDesc: 'A playful rivalry.',
    label: 'Enemies',
    cardClass: 'border-[#f2d3cf] bg-[#fff5f4]',
    letterClass: 'text-[#a33329]',
    Icon: Flame,
  },
  S: {
    shortDesc: 'A sibling-like bond.',
    label: 'Siblings',
    cardClass: 'border-[#cde6d7] bg-[#f3fbf7]',
    letterClass: 'text-[#1c6b49]',
    Icon: Smile,
  },
}

const FLAMES_ORDER: FlamesLetter[] = ['F', 'L', 'A', 'M', 'E', 'S']

/** Fold 4 six-card showcase explaining what each FLAMES letter stands for. */
export function FlamesLettersMeaningSection({
  activeLetter,
  pairHeading,
}: {
  activeLetter?: FlamesLetter
  pairHeading?: string
}) {
  return (
    <Section
      id="flames-meanings"
      tag="FLAMES Meaning in the Love Calculator"
      title="What Does FLAMES Stand For in a Love Calculator?"
      subtitle={
        pairHeading
          ? `Highlighted result for ${pairHeading}: ${activeLetter ? FLAMES_OUTCOMES[activeLetter].title : ''}.`
          : 'Each letter in FLAMES stands for a classic, playful relationship result. Here’s what every outcome means when you use our love calculator.'
      }
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {FLAMES_ORDER.map((letter) => {
          const meta = CARD_META[letter]
          const Icon = meta.Icon
          const isWinner = activeLetter === letter

          return (
            <article
              key={letter}
              className={`min-w-0 rounded-[24px] border p-6 shadow-card transition hover:-translate-y-0.5 ${
                isWinner
                  ? 'border-brand bg-surface-tint ring-2 ring-brand/20'
                  : meta.cardClass
              }`}
            >
              <div className="flex items-center justify-between">
                <span className={`text-3xl font-extrabold leading-none ${meta.letterClass}`}>
                  {letter}
                </span>
                <span
                  className={`grid size-10 place-items-center rounded-xl ${
                    isWinner ? 'bg-brand text-white' : 'bg-white text-brand ring-1 ring-border-soft'
                  }`}
                >
                  <Icon className="size-5" aria-hidden="true" />
                </span>
              </div>

              <h3 className="mt-4 text-xl font-bold text-ink">{meta.label}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{meta.shortDesc}</p>
            </article>
          )
        })}
      </div>
    </Section>
  )
}
