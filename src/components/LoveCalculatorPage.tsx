'use client'

import { AboutSection } from '@/components/sections/AboutSection'
import { AlgorithmJournalSection } from '@/components/sections/AlgorithmJournalSection'
import { CtaBannerSection } from '@/components/sections/CtaBannerSection'
import { FaqSection } from '@/components/sections/FaqSection'
import { HeroCalculatorSection } from '@/components/sections/HeroCalculatorSection'
import { HowItWorksSection } from '@/components/sections/HowItWorksSection'
import { RelatedCalculatorsSection } from '@/components/sections/RelatedCalculatorsSection'
import { ScoreMeaningsSection } from '@/components/sections/ScoreMeaningsSection'
import { TestimonialsSection } from '@/components/sections/TestimonialsSection'
import { WhyUseSection } from '@/components/sections/WhyUseSection'
import { useCalculator } from '@/lib/useCalculator'

export function LoveCalculatorPage() {
  const {
    mode,
    firstName,
    secondName,
    firstGender,
    secondGender,
    validationError,
    previewDetails,
    fullResultHref,
    handleFirstNameChange,
    handleSecondNameChange,
    handleFirstGenderChange,
    handleSecondGenderChange,
    handleSelectMode,
    handleSubmit,
    handleReset,
  } = useCalculator('Love')

  return (
    <>
      <HeroCalculatorSection
        mode={mode}
        firstName={firstName}
        secondName={secondName}
        firstGender={firstGender}
        secondGender={secondGender}
        validationError={validationError}
        previewDetails={previewDetails}
        fullResultHref={fullResultHref}
        onFirstNameChange={handleFirstNameChange}
        onSecondNameChange={handleSecondNameChange}
        onFirstGenderChange={handleFirstGenderChange}
        onSecondGenderChange={handleSecondGenderChange}
        onSubmit={handleSubmit}
        onReset={handleReset}
      />
      <ScoreMeaningsSection />
      <HowItWorksSection />
      <WhyUseSection />
      <AlgorithmJournalSection />
      <RelatedCalculatorsSection onSelectMode={handleSelectMode} />
      <AboutSection />
      <FaqSection />
      <TestimonialsSection />
      <CtaBannerSection onSelectMode={handleSelectMode} />
    </>
  )
}
