import type { Metadata } from 'next'
import { Suspense } from 'react'
import {
  CalculatorPageClient,
  CalculatorPageFallback,
} from '@/components/CalculatorPageClient'

export const metadata: Metadata = {
  title: 'Love Calculator | LoveMeter',
  description:
    'Enter two names in LoveMeter’s free Love Calculator to get an instant compatibility percentage and playful match message.',
}

export default function CalculatorPage() {
  return (
    <Suspense fallback={<CalculatorPageFallback />}>
      <CalculatorPageClient />
    </Suspense>
  )
}
