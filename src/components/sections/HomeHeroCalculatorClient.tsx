'use client'

import { HeroCalculatorSection } from '@/components/sections/HeroCalculatorSection'
import { useCalculator } from '@/lib/useCalculator'

/** Interactive client island for the homepage hero calculator so lower SEO sections remain server-rendered. */
export function HomeHeroCalculatorClient() {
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
    handleSubmit,
    handleReset,
  } = useCalculator('Love')

  return (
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
  )
}
