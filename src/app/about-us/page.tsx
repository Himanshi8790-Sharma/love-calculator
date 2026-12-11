import type { Metadata } from 'next'
import { AboutHeroSection } from '@/components/about/AboutHeroSection'
import { AboutMissionValuesSection } from '@/components/about/AboutMissionValuesSection'
import { AboutProcessVisualSection } from '@/components/about/AboutProcessVisualSection'
import { AboutStorySection } from '@/components/about/AboutStorySection'
import { AboutWhyChooseSection } from '@/components/about/AboutWhyChooseSection'
import { CtaBannerSection } from '@/components/sections/CtaBannerSection'
import { FaqSection } from '@/components/sections/FaqSection'
import { TestimonialsSection } from '@/components/sections/TestimonialsSection'
import { ABOUT_FAQ_ITEMS } from '@/data/content'

export const metadata: Metadata = {
  title: 'About Us | LoveMeter',
  description:
    'Discover the story, mission, values, and privacy-first design behind LoveMeter’s free Love, Zodiac, and FLAMES calculators.',
}

export default function AboutPage() {
  return (
    <>
      <AboutHeroSection />
      <AboutStorySection />
      <AboutMissionValuesSection />
      <AboutWhyChooseSection />
      <AboutProcessVisualSection />
      <TestimonialsSection />
      <FaqSection
        items={ABOUT_FAQ_ITEMS}
        tag="Good to Know"
        title="Frequently Asked Questions"
        background="soft"
      />
      <CtaBannerSection
        title="Ready to explore your love spark?"
        description="Try our free Love, Zodiac Compatibility, or FLAMES calculators right now."
        ctaLabel="Test Your Love →"
        ctaHref="/calculator"
      />
    </>
  )
}
