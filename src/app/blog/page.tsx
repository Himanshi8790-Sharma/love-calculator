import type { Metadata } from 'next'
import { AlgorithmJournalSection } from '@/components/sections/AlgorithmJournalSection'
import { CtaBannerSection } from '@/components/sections/CtaBannerSection'
import { HowItWorksSection } from '@/components/sections/HowItWorksSection'
import { ScoreMeaningsSection } from '@/components/sections/ScoreMeaningsSection'

export const metadata: Metadata = {
  title: 'Blog | LoveMeter',
  description:
    'Read the LoveMeter journal to see how the name love score is calculated and how to interpret your percentage.',
}

export default function BlogPage() {
  return (
    <>
      <AlgorithmJournalSection />
      <HowItWorksSection />
      <ScoreMeaningsSection />
      <CtaBannerSection />
    </>
  )
}
