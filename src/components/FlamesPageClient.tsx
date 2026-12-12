'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { type FormEvent, useEffect, useState } from 'react'
import { FlamesBenefitsSection } from '@/components/flames/FlamesBenefitsSection'
import { FlamesExampleSection } from '@/components/flames/FlamesExampleSection'
import { FlamesHeroCalculatorSection } from '@/components/flames/FlamesHeroCalculatorSection'
import { FlamesHowItWorksSection } from '@/components/flames/FlamesHowItWorksSection'
import { FlamesLettersMeaningSection } from '@/components/flames/FlamesLettersMeaningSection'
import { FlamesResultSection } from '@/components/flames/FlamesResultSection'
import { CtaBannerSection } from '@/components/sections/CtaBannerSection'
import { FaqSection } from '@/components/sections/FaqSection'
import { RelatedCalculatorsSection } from '@/components/sections/RelatedCalculatorsSection'
import { FLAMES_FAQ_ITEMS } from '@/data/content'
import { calculateFlamesResult } from '@/lib/flames'

export function FlamesPageFallback() {
  return <FlamesPageView initialFirst="" initialSecond="" />
}

function FlamesPageView({
  initialFirst,
  initialSecond,
}: {
  initialFirst: string
  initialSecond: string
}) {
  const router = useRouter()
  const [firstName, setFirstName] = useState(initialFirst)
  const [secondName, setSecondName] = useState(initialSecond)
  const [activePair, setActivePair] = useState<{
    first: string
    second: string
  } | null>(
    initialFirst.trim() && initialSecond.trim()
      ? { first: initialFirst, second: initialSecond }
      : null,
  )

  useEffect(() => {
    setFirstName(initialFirst)
    setSecondName(initialSecond)
    if (initialFirst.trim() && initialSecond.trim()) {
      setActivePair({ first: initialFirst, second: initialSecond })
    }
  }, [initialFirst, initialSecond])

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!firstName.trim() || !secondName.trim()) return
    setActivePair({ first: firstName, second: secondName })
    router.replace(
      `/flames-calculator?${new URLSearchParams({ first: firstName, second: secondName }).toString()}`,
      { scroll: false },
    )
  }

  const result = activePair
    ? calculateFlamesResult(activePair.first, activePair.second)
    : null

  return (
    <>
      <FlamesHeroCalculatorSection
        firstName={firstName}
        secondName={secondName}
        onFirstNameChange={setFirstName}
        onSecondNameChange={setSecondName}
        onSubmit={handleSubmit}
        result={result}
      />
      <FlamesResultSection result={result} />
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
  const searchParams = useSearchParams()
  const initialFirst = searchParams.get('first') ?? ''
  const initialSecond = searchParams.get('second') ?? ''

  return <FlamesPageView initialFirst={initialFirst} initialSecond={initialSecond} />
}
