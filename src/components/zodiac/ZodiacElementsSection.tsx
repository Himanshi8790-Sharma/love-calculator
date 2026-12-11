import { Droplets, Flame, Sprout, Wind } from 'lucide-react'
import { Section } from '@/components/ui/Section'

const ELEMENTS = [
  {
    name: 'Fire',
    signs: 'Aries · Leo · Sagittarius',
    description: 'Passion, confidence and enthusiasm that bring bold energy to any love match.',
    cardClass: 'border-[#f3d1dc] bg-[#fff5f8]',
    titleClass: 'text-[#861b41]',
    iconBgClass: 'bg-[#fae5ed] text-[#861b41]',
    Icon: Flame,
  },
  {
    name: 'Earth',
    signs: 'Taurus · Virgo · Capricorn',
    description: 'Stability, practicality and patience that build steady, loyal bonds.',
    cardClass: 'border-[#cde6d7] bg-[#f4fbf7]',
    titleClass: 'text-[#1c6b49]',
    iconBgClass: 'bg-[#e3f5eb] text-[#1c6b49]',
    Icon: Sprout,
  },
  {
    name: 'Air',
    signs: 'Gemini · Libra · Aquarius',
    description: 'Communication, ideas and curiosity that keep conversations and chemistry flowing.',
    cardClass: 'border-[#f2dec2] bg-[#fffaf2]',
    titleClass: 'text-[#9e5314]',
    iconBgClass: 'bg-[#fcefd8] text-[#9e5314]',
    Icon: Wind,
  },
  {
    name: 'Water',
    signs: 'Cancer · Scorpio · Pisces',
    description: 'Emotions, intuition and sensitivity that create deep, caring connections.',
    cardClass: 'border-[#e6d1eb] bg-[#fcf4fc]',
    titleClass: 'text-[#7b2575]',
    iconBgClass: 'bg-[#f5e3f6] text-[#7b2575]',
    Icon: Droplets,
  },
] as const

/** Fold 3 four classical zodiac elements section. */
export function ZodiacElementsSection() {
  return (
    <div className="bg-surface-soft">
      <Section
        id="zodiac-elements"
        tag="ZODIAC ELEMENTS IN THE LOVE CALCULATOR"
        title="Four Zodiac Elements Behind Your Love Calculator Match"
        subtitle="Every zodiac sign belongs to one of four elements that guide attraction, loyalty and communication. Our love calculator compares these elements to show how two signs match."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          {ELEMENTS.map(({ name, signs, description, cardClass, titleClass, iconBgClass, Icon }) => (
            <article
              key={name}
              className={`rounded-[24px] border p-6 shadow-card transition hover:-translate-y-0.5 sm:p-7 ${cardClass}`}
            >
              <div className="flex items-center gap-3">
                <span
                  className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${iconBgClass}`}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className={`text-xl font-bold ${titleClass}`}>{name}</h3>
              </div>

              <p className="mt-4 text-base font-bold text-ink">{signs}</p>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{description}</p>
            </article>
          ))}
        </div>
      </Section>
    </div>
  )
}
