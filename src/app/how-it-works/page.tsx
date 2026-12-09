import type { Metadata } from 'next'
import { AlgorithmJournalSection } from '@/components/sections/AlgorithmJournalSection'
import { CtaBannerSection } from '@/components/sections/CtaBannerSection'
import { FaqSection } from '@/components/sections/FaqSection'
import { HowItWorksSection } from '@/components/sections/HowItWorksSection'
import { ScoreMeaningsSection } from '@/components/sections/ScoreMeaningsSection'

export const metadata: Metadata = {
  title: 'How It Works | LoveMeter',
  description:
    'Learn how LoveMeter turns two names into a repeatable compatibility percentage and what each score band means.',
}

export default function HowItWorksPage() {
  return (
    <>
      <HowItWorksSection />
      <ScoreMeaningsSection />
      <AlgorithmJournalSection />
      <FaqSection />
      <CtaBannerSection />
    </>
  )
}
