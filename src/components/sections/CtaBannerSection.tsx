'use client'

import Link from 'next/link'
import type { CalculatorMode } from '@/lib/calculator'

type CtaBannerSectionProps = {
  onSelectMode?: (mode: CalculatorMode) => void
}

export function CtaBannerSection({ onSelectMode }: CtaBannerSectionProps) {
  return (
    <section className="bg-[#761738] px-6 py-14 text-center text-white">
      <h2 className="font-serif text-4xl">Ready to see your spark?</h2>
      <p className="my-4">Pick two names and give it a try.</p>
      <Link
        href="/calculator"
        onClick={onSelectMode ? () => onSelectMode('Love') : undefined}
        className="inline-flex min-h-12 items-center rounded-full bg-white px-6 font-bold text-[#761738]"
      >
        Test Your Love →
      </Link>
    </section>
  )
}
