'use client'

import { useSearchParams } from 'next/navigation'
import { type FormEvent, useEffect, useRef, useState } from 'react'
import { CtaBannerSection } from '@/components/sections/CtaBannerSection'
import { FaqSection } from '@/components/sections/FaqSection'
import { RelatedCalculatorsSection } from '@/components/sections/RelatedCalculatorsSection'
import { ZodiacElementsSection } from '@/components/zodiac/ZodiacElementsSection'
import { ZodiacFactorsSection } from '@/components/zodiac/ZodiacFactorsSection'
import { ZodiacHeroCalculatorSection } from '@/components/zodiac/ZodiacHeroCalculatorSection'
import { ZodiacResultSection } from '@/components/zodiac/ZodiacResultSection'
import { ZodiacSignsGridSection } from '@/components/zodiac/ZodiacSignsGridSection'
import { ZODIAC_FAQ_ITEMS, ZODIAC_RELATED_CALCULATORS } from '@/data/content'
import { type ZodiacSign, getZodiacResult, parseZodiacSign } from '@/lib/zodiac'

export function ZodiacPageFallback() {
  return <ZodiacPageView initialYour="Aries" initialTheir="Libra" hasQuery={false} />
}

function ZodiacPageView({
  initialYour,
  initialTheir,
  hasQuery,
}: {
  initialYour: ZodiacSign
  initialTheir: ZodiacSign
  hasQuery: boolean
}) {
  const [yourSign, setYourSign] = useState<ZodiacSign>(initialYour)
  const [theirSign, setTheirSign] = useState<ZodiacSign>(initialTheir)
  const [pickTarget, setPickTarget] = useState<'your' | 'their'>('your')
  const [activePair, setActivePair] = useState<{
    your: ZodiacSign
    their: ZodiacSign
  } | null>(hasQuery ? { your: initialYour, their: initialTheir } : null)
  const shouldScrollRef = useRef(hasQuery)

  useEffect(() => {
    setYourSign(initialYour)
    setTheirSign(initialTheir)
    if (hasQuery) {
      shouldScrollRef.current = true
      setActivePair({ your: initialYour, their: initialTheir })
    }
  }, [initialYour, initialTheir, hasQuery])

  useEffect(() => {
    if (activePair && shouldScrollRef.current) {
      shouldScrollRef.current = false
      const frameId = requestAnimationFrame(() => {
        document
          .getElementById('zodiac-result')
          ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      })
      return () => cancelAnimationFrame(frameId)
    }
  }, [activePair])

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    shouldScrollRef.current = true
    setActivePair({ your: yourSign, their: theirSign })
  }

  function handlePickSignFromGrid(sign: ZodiacSign) {
    if (pickTarget === 'your') {
      setYourSign(sign)
      setPickTarget('their')
    } else {
      setTheirSign(sign)
      setPickTarget('your')
    }
  }

  const result = activePair ? getZodiacResult(activePair.your, activePair.their) : null

  return (
    <>
      <ZodiacHeroCalculatorSection
        yourSign={yourSign}
        theirSign={theirSign}
        onYourSignChange={setYourSign}
        onTheirSignChange={setTheirSign}
        onSubmit={handleSubmit}
        result={result}
      />
      <ZodiacResultSection result={result} />
      <ZodiacElementsSection />
      <ZodiacSignsGridSection
        selectedYour={yourSign}
        selectedTheir={theirSign}
        onPickSign={handlePickSignFromGrid}
      />
      <ZodiacFactorsSection />
      <RelatedCalculatorsSection
        customCards={ZODIAC_RELATED_CALCULATORS}
        background="page"
        tag="MORE LOVE CALCULATOR TOOLS"
        title="Related Love Calculators to Try Next"
        subtitle="Liked your zodiac match? Try our other free love calculator tools for names, friendships and the classic FLAMES game."
      />
      <FaqSection
        items={ZODIAC_FAQ_ITEMS}
        tag="ZODIAC LOVE CALCULATOR FAQ"
        title="Frequently Asked Questions"
        background="soft"
      />
      <CtaBannerSection
        title="Ready to check your star match?"
        description="Compare any two zodiac signs and explore your cosmic compatibility in seconds."
        ctaLabel="Compare Zodiac Signs →"
        ctaHref="/zodiac-compatibility#zodiac-calculator"
      />
    </>
  )
}

export function ZodiacPageClient() {
  const searchParams = useSearchParams()
  const yourParam = searchParams.get('your')
  const theirParam = searchParams.get('their')
  const hasQuery = Boolean(yourParam && theirParam)

  return (
    <ZodiacPageView
      initialYour={parseZodiacSign(yourParam, 'Aries')}
      initialTheir={parseZodiacSign(theirParam, 'Libra')}
      hasQuery={hasQuery}
    />
  )
}
