'use client'

import { useSearchParams } from 'next/navigation'
import { CtaBannerSection } from '@/components/sections/CtaBannerSection'
import { FaqSection } from '@/components/sections/FaqSection'
import { HeroCalculatorSection } from '@/components/sections/HeroCalculatorSection'
import { RelatedCalculatorsSection } from '@/components/sections/RelatedCalculatorsSection'
import { ScoreMeaningsSection } from '@/components/sections/ScoreMeaningsSection'
import type { CalculatorMode } from '@/lib/calculator'
import { useCalculator } from '@/lib/useCalculator'

export function CalculatorPageFallback() {
  return <CalculatorView initialMode="Love" />
}

function CalculatorView({ initialMode }: { initialMode: CalculatorMode }) {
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
  } = useCalculator(initialMode)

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
      <ScoreMeaningsSection />
      <RelatedCalculatorsSection onSelectMode={handleSelectMode} />
      <FaqSection />
      <CtaBannerSection onSelectMode={handleSelectMode} />
    </>
  )
}

export function CalculatorPageClient() {
  const searchParams = useSearchParams()
  const modeParam = searchParams.get('mode')?.toLowerCase()
  const initialMode: CalculatorMode = modeParam === 'friendship' ? 'Friendship' : 'Love'

  return <CalculatorView initialMode={initialMode} />
}
