'use client'

import { Section } from '@/components/ui/Section'
import { ZODIAC_SYMBOLS } from '@/components/zodiac/ZodiacHeroCalculatorSection'
import { ZODIAC_META, ZODIAC_SIGNS, type ZodiacSign } from '@/lib/zodiac'

type ZodiacSignsGridSectionProps = {
  selectedYour: ZodiacSign
  selectedTheir: ZodiacSign
  onPickSign?: (sign: ZodiacSign) => void
}

/** Fold 4 directory displaying all 12 zodiac signs, date ranges, and elements. */
export function ZodiacSignsGridSection({
  selectedYour,
  selectedTheir,
  onPickSign,
}: ZodiacSignsGridSectionProps) {
  return (
    <Section
      id="zodiac-signs"
      tag="ZODIAC SIGNS DIRECTORY"
      title="All 12 Zodiac Signs for the Love Calculator"
      subtitle="Browse every star sign with its date range and element. Click any card to load that sign into the love calculator and check your match."
    >
      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4 sm:gap-5">
        {ZODIAC_SIGNS.map((sign) => {
          const meta = ZODIAC_META[sign]
          const isSelected = sign === selectedYour || sign === selectedTheir

          return (
            <button
              key={sign}
              type="button"
              onClick={() => {
                onPickSign?.(sign)
                document.getElementById('zodiac-calculator')?.scrollIntoView({ behavior: 'smooth' })
              }}
              className={`flex min-w-0 flex-col items-center rounded-[24px] border p-4 text-center shadow-card transition hover:-translate-y-0.5 sm:p-6 ${
                isSelected
                  ? 'border-brand bg-surface-tint ring-2 ring-brand/15'
                  : 'border-border-soft bg-surface-card hover:border-brand/35'
              }`}
            >
              <span
                className={`grid size-11 place-items-center rounded-2xl text-xl font-bold ${
                  isSelected ? 'bg-brand text-white' : 'bg-surface-pill text-brand'
                }`}
                aria-hidden="true"
              >
                {ZODIAC_SYMBOLS[sign]}
              </span>

              <h3 className="mt-3.5 text-base font-bold text-ink sm:text-lg">{sign}</h3>
              <p className="mt-1 text-xs text-ink-muted sm:text-sm">{meta.dates}</p>

              <span className="mt-3 inline-flex rounded-full bg-surface-badge px-3 py-1 text-xs font-semibold text-brand">
                {meta.element}
              </span>
            </button>
          )
        })}
      </div>
    </Section>
  )
}
