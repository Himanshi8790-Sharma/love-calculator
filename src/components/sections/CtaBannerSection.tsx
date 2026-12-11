
'use client'

import Link from 'next/link'
import type { CalculatorMode } from '@/lib/calculator'

type CtaBannerSectionProps = {
  onSelectMode?: (mode: CalculatorMode) => void
  title?: string
  description?: string
  ctaLabel?: string
  ctaHref?: string
}

export function CtaBannerSection({
  onSelectMode,
  title = 'Ready to see your spark?',
  description = 'Pick two names and give it a try.',
  ctaLabel = 'Test Your Love →',
  ctaHref = '/calculator',
}: CtaBannerSectionProps) {
  return (
    <section className="mx-auto mb-12 max-w-[1328px] rounded-3xl bg-brand-deep px-4 py-14 text-center text-white sm:mb-16 sm:px-6 sm:py-16">
      <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">{title}</h2>
      <p className="my-4 text-base text-white/90">{description}</p>
      <Link
        href={ctaHref}
        onClick={onSelectMode ? () => onSelectMode('Love') : undefined}
        className="inline-flex min-h-12 max-w-full items-center justify-center rounded-full bg-white px-6 text-center font-bold text-brand-deep transition hover:bg-surface-soft sm:px-7"
      >
        {ctaLabel}
      </Link>
    </section>
  )
}
