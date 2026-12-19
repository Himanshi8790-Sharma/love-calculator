'use client'

import { type FormEvent, useEffect, useRef, useState } from 'react'
import { CtaBannerSection } from '@/components/sections/CtaBannerSection'
import { FaqSection } from '@/components/sections/FaqSection'
import { RelatedCalculatorsSection } from '@/components/sections/RelatedCalculatorsSection'
import { HeartSurprise } from '@/components/ui/HeartSurprise'
import { ZodiacElementsSection } from '@/components/zodiac/ZodiacElementsSection'
import { ZodiacFactorsSection } from '@/components/zodiac/ZodiacFactorsSection'
import { ZodiacHeroCalculatorSection } from '@/components/zodiac/ZodiacHeroCalculatorSection'
import { ZodiacResultSection } from '@/components/zodiac/ZodiacResultSection'
import { ZodiacSignsGridSection } from '@/components/zodiac/ZodiacSignsGridSection'
import { ZODIAC_FAQ_ITEMS, ZODIAC_RELATED_CALCULATORS } from '@/data/content'
import { loadZodiacSession, saveZodiacSession } from '@/lib/calculatorSession'
import { type ZodiacSign, getZodiacResult, parseZodiacSign } from '@/lib/zodiac'

export function ZodiacPageFallback() {
  return <ZodiacPageView />
}

function ZodiacPageView() {
  const [yourSign, setYourSign] = useState<ZodiacSign>('Aries')
  const [theirSign, setTheirSign] = useState<ZodiacSign>('Libra')
  const [pickTarget, setPickTarget] = useState<'your' | 'their'>('your')
  const [activePair, setActivePair] = useState<{
    your: ZodiacSign
    their: ZodiacSign
  } | null>(null)
  const [surpriseId, setSurpriseId] = useState(0)
  const shouldScrollRef = useRef(false)

  useEffect(() => {
    const hasResultHash = window.location.hash === '#zodiac-result'
    const search = window.location.search
    if (search) {
      const params = new URLSearchParams(search)
      const qYour = params.get('your')
      const qTheir = params.get('their')
      window.history.replaceState(null, '', '/zodiac-compatibility/')
      if (qYour && qTheir) {
        const parsedYour = parseZodiacSign(qYour, 'Aries')
        const parsedTheir = parseZodiacSign(qTheir, 'Libra')
        setYourSign(parsedYour)
        setTheirSign(parsedTheir)
        shouldScrollRef.current = true
        setActivePair({ your: parsedYour, their: parsedTheir })
        saveZodiacSession({
          yourSign: parsedYour,
          theirSign: parsedTheir,
          hasResult: true,
          shouldScroll: false,
        })
        return
      }
    }

    const saved = loadZodiacSession()
    if (saved) {
      setYourSign(saved.yourSign)
      setTheirSign(saved.theirSign)
      if (saved.hasResult) {
        shouldScrollRef.current = Boolean(saved.shouldScroll) || hasResultHash
        setActivePair({ your: saved.yourSign, their: saved.theirSign })
      }
    } else if (hasResultHash) {
      shouldScrollRef.current = true
    }
  }, [])

  useEffect(() => {
    if (!activePair || !shouldScrollRef.current) return

    let frameId = 0
    const timeoutId = window.setTimeout(() => {
      frameId = window.requestAnimationFrame(() => {
        const target = document.getElementById('zodiac-result')
        if (!target) return

        shouldScrollRef.current = false
        target.scrollIntoView({ behavior: 'smooth', block: 'start' })

        const saved = loadZodiacSession()
        if (saved?.shouldScroll) {
          saveZodiacSession({ ...saved, shouldScroll: false })
        }
        if (window.location.hash === '#zodiac-result') {
          window.history.replaceState(null, '', '/zodiac-compatibility/')
        }
      })
    }, 60)

    return () => {
      window.clearTimeout(timeoutId)
      if (frameId) window.cancelAnimationFrame(frameId)
    }
  }, [activePair])

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSurpriseId((current) => current + 1)
    shouldScrollRef.current = true
    setActivePair({ your: yourSign, their: theirSign })
    saveZodiacSession({
      yourSign,
      theirSign,
      hasResult: true,
      shouldScroll: false,
    })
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
      {surpriseId > 0 && <HeartSurprise key={surpriseId} trigger={surpriseId} />}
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
  return <ZodiacPageView />
}
