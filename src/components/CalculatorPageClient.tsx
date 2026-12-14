'use client'

import { useSearchParams } from 'next/navigation'
import { CtaBannerSection } from '@/components/sections/CtaBannerSection'
import { FaqSection } from '@/components/sections/FaqSection'
import { HeroCalculatorSection } from '@/components/sections/HeroCalculatorSection'
import { HowItWorksSection } from '@/components/sections/HowItWorksSection'
import { RelatedCalculatorsSection } from '@/components/sections/RelatedCalculatorsSection'
import { ScoreMeaningsSection } from '@/components/sections/ScoreMeaningsSection'
import { TestimonialsSection } from '@/components/sections/TestimonialsSection'
import { type CalculatorMode, parseCalculatorMode } from '@/lib/calculator'
import { useCalculator } from '@/lib/useCalculator'

export function CalculatorPageFallback() {
  return <CalculatorView initialMode="Love" />
}

function CalculatorView({ initialMode }: { initialMode: CalculatorMode }) {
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
  } = useCalculator(initialMode)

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
      <RelatedCalculatorsSection onSelectMode={handleSelectMode} />
      <TestimonialsSection />
      <FaqSection />
      <CtaBannerSection onSelectMode={handleSelectMode} />
    </>
  )
}

export function CalculatorPageClient() {
  const searchParams = useSearchParams()
  const initialMode = parseCalculatorMode(searchParams.get('mode'))

  return <CalculatorView initialMode={initialMode} />
}
