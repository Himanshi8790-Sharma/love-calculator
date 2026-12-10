import type { Metadata } from 'next'
import { CtaBannerSection } from '@/components/sections/CtaBannerSection'
import { FaqSection } from '@/components/sections/FaqSection'

export const metadata: Metadata = {
  title: 'Frequently Asked Questions | LoveMeter',
  description:
    'Find answers to common questions about how LoveMeter works, score repeatability, privacy, and calculator modes.',
}

export default function FaqPage() {
  return (
    <>
      <FaqSection />
      <CtaBannerSection />
    </>
  )
}
