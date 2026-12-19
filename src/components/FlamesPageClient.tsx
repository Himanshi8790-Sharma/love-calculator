'use client'

import { type FormEvent, useEffect, useState } from 'react'
import { FlamesBenefitsSection } from '@/components/flames/FlamesBenefitsSection'
import { FlamesExampleSection } from '@/components/flames/FlamesExampleSection'
import { FlamesHeroCalculatorSection } from '@/components/flames/FlamesHeroCalculatorSection'
import { FlamesHowItWorksSection } from '@/components/flames/FlamesHowItWorksSection'
import { FlamesLettersMeaningSection } from '@/components/flames/FlamesLettersMeaningSection'
import { CtaBannerSection } from '@/components/sections/CtaBannerSection'
import { FaqSection } from '@/components/sections/FaqSection'
import { RelatedCalculatorsSection } from '@/components/sections/RelatedCalculatorsSection'
import { HeartSurprise } from '@/components/ui/HeartSurprise'
import { FLAMES_FAQ_ITEMS } from '@/data/content'
import {
  clearFlamesSession,
  loadFlamesSession,
  saveFlamesSession,
} from '@/lib/calculatorSession'
import { calculateFlamesResult } from '@/lib/flames'
import { useNameHistory } from '@/lib/useNameHistory'

export function FlamesPageFallback() {
  return <FlamesPageView />
}

function FlamesPageView() {
  const [firstName, setFirstName] = useState('')
  const [secondName, setSecondName] = useState('')
  const [validationError, setValidationError] = useState<string | null>(null)
  const [activePair, setActivePair] = useState<{
    first: string
    second: string
  } | null>(null)
  const [surpriseId, setSurpriseId] = useState(0)
  const { history, saveNames, clearHistory } = useNameHistory()

  useEffect(() => {
    const search = window.location.search
    if (search) {
      const params = new URLSearchParams(search)
      const qFirst = (params.get('first') ?? '').trim()
      const qSecond = (params.get('second') ?? '').trim()
      window.history.replaceState(null, '', '/flames-calculator/')
      if (qFirst && qSecond) {
        setFirstName(qFirst)
        setSecondName(qSecond)
        setActivePair({ first: qFirst, second: qSecond })
        saveFlamesSession({ firstName: qFirst, secondName: qSecond, hasResult: true })
        return
      }
    }

    const saved = loadFlamesSession()
    if (saved) {
      setFirstName(saved.firstName)
      setSecondName(saved.secondName)
      if (saved.hasResult && saved.firstName.trim() && saved.secondName.trim()) {
        setActivePair({ first: saved.firstName, second: saved.secondName })
      }
    }
  }, [])

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmedFirst = firstName.trim().replace(/\s+/g, ' ')
    const trimmedSecond = secondName.trim().replace(/\s+/g, ' ')
    if (!trimmedFirst || !trimmedSecond) {
      setValidationError('Please enter both names to calculate your FLAMES result.')
      return
    }
    setValidationError(null)
    saveNames(trimmedFirst, trimmedSecond)
    setActivePair({ first: trimmedFirst, second: trimmedSecond })
    saveFlamesSession({ firstName: trimmedFirst, secondName: trimmedSecond, hasResult: true })
  }

  function handleCalculateClick() {
    setSurpriseId((current) => current + 1)
  }

  function handleReset() {
    setActivePair(null)
    setValidationError(null)
    clearFlamesSession()
  }

  const result = activePair
    ? calculateFlamesResult(activePair.first, activePair.second)
    : null

  return (
    <>
      {surpriseId > 0 && <HeartSurprise key={surpriseId} trigger={surpriseId} />}
      <FlamesHeroCalculatorSection
        firstName={firstName}
        secondName={secondName}
        onFirstNameChange={(value) => {
          setFirstName(value)
          if (validationError) setValidationError(null)
        }}
        onSecondNameChange={(value) => {
          setSecondName(value)
          if (validationError) setValidationError(null)
        }}
        onSubmit={handleSubmit}
        onCalculateClick={handleCalculateClick}
        onReset={handleReset}
        validationError={validationError}
        nameHistory={history}
        onClearHistory={clearHistory}
        result={result}
      />
      {/* {!result && <FlamesResultSection result={null} />} */}
      <FlamesHowItWorksSection />
      <FlamesLettersMeaningSection
        activeLetter={result?.outcome.letter}
        pairHeading={result ? `${result.firstName} & ${result.secondName}` : undefined}
      />
      <FlamesExampleSection
        firstName={result ? result.firstName : 'Alex'}
        secondName={result ? result.secondName : 'Jamie'}
        isLive={Boolean(result)}
      />
      <FlamesBenefitsSection />
      <RelatedCalculatorsSection
        customCards={[
          {
            title: 'Love',
            heading: 'Love Calculator by Name',
            description:
              'Enter two names to get a playful love percentage and see what your love name match says about your connection.',
            buttonLabel: 'Try Love Calculator →',
            href: '/calculator?mode=love',
            icon: 'heart',
          },
          {
            title: 'Friendship',
            heading: 'Friendship Calculator',
            description:
              'Check your friendship compatibility and see how well two friends match, with a fun result you can share.',
            buttonLabel: 'Try Friendship Calculator →',
            href: '/calculator?mode=friendship',
            icon: 'users',
          },
          {
            title: 'Zodiac Compatibility',
            heading: 'Zodiac Compatibility Calculator',
            description:
              'Compare two star signs and see how well they align, like a true love calculator soulmate check based on astrology.',
            buttonLabel: 'Try Zodiac Compatibility →',
            href: '/zodiac-compatibility',
            icon: 'zodiac',
          },
        ]}
        background="soft"
        tag="More Love Calculator Tools"
        title="Related Love Calculators to Try Next"
        subtitle="Enjoyed your FLAMES result? Try our free Love, Friendship and Zodiac Compatibility calculators next."
      />
      <FaqSection
        items={FLAMES_FAQ_ITEMS}
        tag="FLAMES Love Calculator FAQ"
        title="Frequently Asked Questions"
        background="page"
      />
      <CtaBannerSection
        title="Ready to Play the FLAMES Game?"
        description="Enter two names and discover your playful FLAMES result in seconds."
        ctaLabel="Play FLAMES Now →"
        ctaHref="/flames-calculator#flames-calculator"
      />
    </>
  )
}

export function FlamesPageClient() {
  return <FlamesPageView />
}
