'use client'

import { AboutSection } from '@/components/sections/AboutSection'
import { AlgorithmJournalSection } from '@/components/sections/AlgorithmJournalSection'
import { CtaBannerSection } from '@/components/sections/CtaBannerSection'
import { FaqSection } from '@/components/sections/FaqSection'
import { HeroCalculatorSection } from '@/components/sections/HeroCalculatorSection'
import { HowItWorksSection } from '@/components/sections/HowItWorksSection'
import { RelatedCalculatorsSection } from '@/components/sections/RelatedCalculatorsSection'
import { ScoreMeaningsSection } from '@/components/sections/ScoreMeaningsSection'
import { useCalculator } from '@/lib/useCalculator'

export function LoveCalculatorPage() {
  const {
    mode,
    firstName,
    secondName,
    pair,
    score,
    handleFirstNameChange,
    handleSecondNameChange,
    handleSelectMode,
    handleSubmit,
  } = useCalculator('Love')

  return (
    <>
      <HeroCalculatorSection
        mode={mode}
        firstName={firstName}
        secondName={secondName}
        pair={pair}
        score={score}
        onFirstNameChange={handleFirstNameChange}
        onSecondNameChange={handleSecondNameChange}
        onSubmit={handleSubmit}
      />
      <HowItWorksSection />
      <ScoreMeaningsSection />
      <AboutSection />
      <AlgorithmJournalSection />
      <RelatedCalculatorsSection onSelectMode={handleSelectMode} />
      <FaqSection />
      <CtaBannerSection onSelectMode={handleSelectMode} />
    </>
  )
}
