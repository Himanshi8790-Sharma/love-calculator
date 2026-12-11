import type { Metadata } from 'next'
import { HowItWorksFormulaSection } from '@/components/how-it-works/HowItWorksFormulaSection'
import { HowItWorksHeroSection } from '@/components/how-it-works/HowItWorksHeroSection'
import { HowItWorksModesSection } from '@/components/how-it-works/HowItWorksModesSection'
import { HowItWorksScoreBandsSection } from '@/components/how-it-works/HowItWorksScoreBandsSection'
import { HowItWorksThreeStepsSection } from '@/components/how-it-works/HowItWorksThreeStepsSection'
import { CtaBannerSection } from '@/components/sections/CtaBannerSection'
import { FaqSection } from '@/components/sections/FaqSection'
import { TestimonialsSection } from '@/components/sections/TestimonialsSection'

export const metadata: Metadata = {
  title: 'How It Works | LoveMeter',
  description:
    'Learn how LoveMeter cleans two names, compares compatibility modes, explains every love score band, and generates a repeatable love percentage.',
}

export default function HowItWorksPage() {
  return (
    <>
      <HowItWorksHeroSection />
      <HowItWorksThreeStepsSection />
      <HowItWorksScoreBandsSection />
      <HowItWorksFormulaSection />
      <HowItWorksModesSection />
      <TestimonialsSection />
      <FaqSection />
      <CtaBannerSection />
    </>
  )
}
