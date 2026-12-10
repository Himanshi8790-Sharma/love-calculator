import type { Metadata } from 'next'
import { Suspense } from 'react'
import { FlamesPageClient, FlamesPageFallback } from '@/components/FlamesPageClient'

export const metadata: Metadata = {
  title: 'FLAMES Calculator | LoveMeter',
  description:
    'Play the classic FLAMES name compatibility game—Friends, Lovers, Affection, Marriage, Enemies, or Siblings.',
}

export default function FlamesCalculatorPage() {
  return (
    <Suspense fallback={<FlamesPageFallback />}>
      <FlamesPageClient />
    </Suspense>
  )
}
