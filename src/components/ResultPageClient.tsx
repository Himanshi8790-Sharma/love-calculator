'use client'

import { Heart } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { ResultCardsGrid } from '@/components/result/ResultCardsGrid'
import { ResultHeroCard } from '@/components/result/ResultHeroCard'
import { ShareResultSection } from '@/components/result/ShareResultSection'
import { CONTAINER_CLASS, PRIMARY_BUTTON_CLASS } from '@/data/content'
import { parseCalculatorMode, parseGender, validateCoupleNames } from '@/lib/calculator'
import {
  type LoveResultSession,
  loadLoveResultSession,
  saveLoveResultSession,
} from '@/lib/calculatorSession'
import { getLoveResultDetails } from '@/lib/resultDetails'

export function ResultPageFallback() {
  return (
    <section className="border-b border-border-hero bg-[radial-gradient(ellipse_at_85%_20%,#f9dce7,transparent_58%),linear-gradient(125deg,#fff8f7,#fff0f4)]">
      <div className={`${CONTAINER_CLASS} py-14 sm:py-20`}>
        <div className="mx-auto max-w-xl rounded-[24px] border border-white bg-surface-card p-6 text-center shadow-calculator sm:rounded-[30px] sm:p-10">
          <p className="text-ink-muted">Calculating your love match...</p>
        </div>
      </div>
    </section>
  )
}

export function ResultPageClient() {
  const [hydrated, setHydrated] = useState(false)
  const [sessionState, setSessionState] = useState<LoveResultSession | null>(null)

  useEffect(() => {
    const search = window.location.search
    if (search) {
      const params = new URLSearchParams(search)
      const qFirst = (params.get('first') ?? params.get('name1') ?? '').trim()
      const qSecond = (params.get('second') ?? params.get('name2') ?? '').trim()
      if (qFirst && qSecond) {
        const parsed: LoveResultSession = {
          firstName: qFirst,
          secondName: qSecond,
          firstGender: parseGender(params.get('fg'), 'male'),
          secondGender: parseGender(params.get('sg'), 'female'),
          mode: parseCalculatorMode(params.get('mode')),
        }
        saveLoveResultSession(parsed)
        setSessionState(parsed)
        window.history.replaceState(null, '', '/result/')
        setHydrated(true)
        return
      }
      window.history.replaceState(null, '', '/result/')
    }

    setSessionState(loadLoveResultSession())
    setHydrated(true)
  }, [])

  if (!hydrated) {
    return <ResultPageFallback />
  }

  const firstName = sessionState?.firstName.trim() ?? ''
  const secondName = sessionState?.secondName.trim() ?? ''
  const firstGender = sessionState?.firstGender ?? 'male'
  const secondGender = sessionState?.secondGender ?? 'female'
  const mode = sessionState?.mode ?? 'Love'

  const hasValidNames = validateCoupleNames(firstName, secondName) === null

  if (!hasValidNames) {
    return (
      <section className="overflow-hidden border-b border-border-hero bg-[radial-gradient(ellipse_at_85%_20%,#f9dce7,transparent_58%),linear-gradient(125deg,#fff8f7,#fff0f4)]">
        <div className={`${CONTAINER_CLASS} py-14 sm:py-20`}>
          <div className="mx-auto max-w-xl min-w-0 rounded-[24px] border border-white bg-surface-card p-6 text-center shadow-calculator sm:rounded-[30px] sm:p-10">
            <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-surface-pill text-brand-icon">
              <Heart className="size-7" />
            </span>
            <h1 className="mt-5 text-2xl font-bold tracking-tight text-ink sm:text-4xl">
              Enter Two Names First
            </h1>
            <p className="mt-3 text-sm leading-6 text-ink-muted sm:text-base">
              Please enter both names in the Love Calculator to view your compatibility score and
              predictions.
            </p>
            <Link
              href="/"
              className={`${PRIMARY_BUTTON_CLASS} mt-6 w-full px-6 py-3.5 text-center text-sm sm:w-auto sm:text-base`}
            >
              <Heart className="size-4 shrink-0" />
              <span>Go to Love Calculator →</span>
            </Link>
          </div>
        </div>
      </section>
    )
  }

  const details = getLoveResultDetails(
    firstName,
    secondName,
    mode,
    firstGender,
    secondGender,
  )

  return (
    <>
      <ResultHeroCard details={details} />
      <ResultCardsGrid details={details} />
      <ShareResultSection details={details} />
    </>
  )
}
