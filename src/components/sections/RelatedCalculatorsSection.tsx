'use client'

import Link from 'next/link'
import { Section } from '@/components/ui/Section'
import { PRIMARY_BUTTON_CLASS, RELATED_CALCULATORS } from '@/data/content'
import type { CalculatorMode } from '@/lib/calculator'

type RelatedCalculatorsSectionProps = {
  onSelectMode?: (mode: CalculatorMode) => void
}

export function RelatedCalculatorsSection({
  onSelectMode,
}: RelatedCalculatorsSectionProps) {
  return (
    <Section id="related" tag="More to explore" title="Related Calculators">
      <div className="mx-auto grid max-w-3xl gap-4 sm:grid-cols-2">
        {RELATED_CALCULATORS.map(({ mode, description }) => (
          <article key={mode} className="rounded-3xl border border-[#eed8e0] bg-white p-6">
            <h3 className="font-serif text-2xl">{mode} Calculator</h3>
            <p className="my-3 text-[#674354]">{description}</p>
            <Link
              className={PRIMARY_BUTTON_CLASS}
              href={mode === 'Friendship' ? '/calculator?mode=friendship' : '/calculator'}
              onClick={onSelectMode ? () => onSelectMode(mode) : undefined}
            >
              Try {mode} Calculator →
            </Link>
          </article>
        ))}
      </div>
    </Section>
  )
}
