'use client'

import { Heart } from 'lucide-react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { CompatibilityBreakdownSection } from '@/components/result/CompatibilityBreakdownSection'
import { EnergyBalanceSection } from '@/components/result/EnergyBalanceSection'
import { LovePredictionsSection } from '@/components/result/LovePredictionsSection'
import { LuckyFeaturesSection } from '@/components/result/LuckyFeaturesSection'
import { PersonalityMatchSection } from '@/components/result/PersonalityMatchSection'
import { RelationshipTimelineSection } from '@/components/result/RelationshipTimelineSection'
import { ResultHeroCard } from '@/components/result/ResultHeroCard'
import { ShareResultSection } from '@/components/result/ShareResultSection'
import { CONTAINER_CLASS, PRIMARY_BUTTON_CLASS } from '@/data/content'
import { parseCalculatorMode, parseGender, validateCoupleNames } from '@/lib/calculator'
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
  const searchParams = useSearchParams()
  const firstName = (searchParams.get('first') ?? '').trim()
  const secondName = (searchParams.get('second') ?? '').trim()
  const firstGender = parseGender(searchParams.get('fg'), 'male')
  const secondGender = parseGender(searchParams.get('sg'), 'female')
  const mode = parseCalculatorMode(searchParams.get('mode'))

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
      <PersonalityMatchSection
        summary={details.personalitySummary}
        traits={details.personalityTraits}
      />
      <CompatibilityBreakdownSection breakdown={details.breakdown} />
      <LuckyFeaturesSection
        luckyColor={details.luckyColor}
        luckyDay={details.luckyDay}
        luckySymbol={details.luckySymbol}
      />
      <LovePredictionsSection predictions={details.predictions} />
      <EnergyBalanceSection energies={details.energies} />
      <RelationshipTimelineSection timeline={details.timeline} />
      <ShareResultSection details={details} />
    </>
  )
}
