import type { Metadata } from 'next'
import { Suspense } from 'react'
import { ZodiacPageClient, ZodiacPageFallback } from '@/components/ZodiacPageClient'

export const metadata: Metadata = {
  title: 'Zodiac Compatibility | LoveMeter',
  description:
    'Explore Zodiac Compatibility between two star signs with LoveMeter.',
}

export default function ZodiacCompatibilityPage() {
  return (
    <Suspense fallback={<ZodiacPageFallback />}>
      <ZodiacPageClient />
    </Suspense>
  )
}
