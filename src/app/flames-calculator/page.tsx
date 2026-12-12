import type { Metadata } from 'next'
import { Suspense } from 'react'
import { FlamesPageClient, FlamesPageFallback } from '@/components/FlamesPageClient'

export const metadata: Metadata = {
  title: 'FLAMES Love Calculator | LoveMeter',
  description:
    'Friends, Lovers, Affection, Marriage, Enemies or Siblings. Enter two names and try the classic FLAMES love calculator game.',
}

export default function FlamesCalculatorPage() {
  return (
    <Suspense fallback={<FlamesPageFallback />}>
      <FlamesPageClient />
    </Suspense>
  )
}
