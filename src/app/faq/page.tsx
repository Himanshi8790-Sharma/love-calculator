import type { Metadata } from 'next'
import { FaqHeroSection } from '@/components/faq/FaqHeroSection'
import { CtaBannerSection } from '@/components/sections/CtaBannerSection'
import { FaqSection } from '@/components/sections/FaqSection'
import { FAQ_PAGE_ITEMS } from '@/data/content'

export const metadata: Metadata = {
  title: 'Frequently Asked Questions | LoveMeter',
  description:
    'Find answers to common questions about how LoveMeter works, score repeatability, privacy, Zodiac Compatibility, and FLAMES.',
}

export default function FaqPage() {
  return (
    <>
      <FaqHeroSection />
      <FaqSection
        items={FAQ_PAGE_ITEMS}
        tag="GOOD TO KNOW LOVE CALCULATOR"
        title="Frequently Asked Questions"
        subtitle="Everything you need to know about our calculators, score bands, and browser privacy."
        background="page"
      />
      <CtaBannerSection />
    </>
  )
}
