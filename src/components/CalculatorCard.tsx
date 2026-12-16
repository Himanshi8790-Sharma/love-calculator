'use client'

import { Flame, Heart, MoonStar } from 'lucide-react'
import dynamic from 'next/dynamic'
import { type FormEvent, useEffect, useState } from 'react'
import { LoveCalculatorTab } from '@/components/calculator/LoveCalculatorTab'
import type { CalculatorMode, Gender } from '@/lib/calculator'
import type { LoveResultDetails } from '@/lib/resultDetails'

const ZodiacCompatibilityTab = dynamic(
  () =>
    import('@/components/calculator/ZodiacCompatibilityTab').then(
      (mod) => mod.ZodiacCompatibilityTab,
    ),
  { ssr: true },
)

const FlamesCalculatorTab = dynamic(
  () =>
    import('@/components/calculator/FlamesCalculatorTab').then(
      (mod) => mod.FlamesCalculatorTab,
    ),
  { ssr: true },
)

type TabId = 'love' | 'zodiac' | 'flames'

const CALCULATOR_TABS: ReadonlyArray<{
  id: TabId
  label: string
  icon: typeof Heart
}> = [
    { id: 'love', label: 'Love Calculator', icon: Heart },
    { id: 'zodiac', label: 'Zodiac Compatibility', icon: MoonStar },
    { id: 'flames', label: 'FLAMES Calculator', icon: Flame },
  ]

type CalculatorCardProps = {
  mode: CalculatorMode
  firstName: string
  secondName: string
  firstGender: Gender
  secondGender: Gender
  validationError?: string | null
  previewDetails: LoveResultDetails | null
  fullResultHref: string | null
  onFirstNameChange: (value: string) => void
  onSecondNameChange: (value: string) => void
  onFirstGenderChange: (gender: Gender) => void
  onSecondGenderChange: (gender: Gender) => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  onReset?: () => void
}

export function CalculatorCard({
  mode,
  firstName,
  secondName,
  firstGender,
  secondGender,
  validationError,
  previewDetails,
  fullResultHref,
  onFirstNameChange,
  onSecondNameChange,
  onFirstGenderChange,
  onSecondGenderChange,
  onSubmit,
  onReset,
}: CalculatorCardProps) {
  const [activeTab, setActiveTab] = useState<TabId>('love')

  useEffect(() => {
    setActiveTab('love')
  }, [mode])

  return (
    <div
      id="calculator"
      className="relative w-full min-w-0 scroll-mt-24 rounded-[24px] border border-border-soft bg-surface-card shadow-calculator sm:rounded-[30px]"
    >
      {/* Top Tab Bar spanning full width */}
      <div
        role="tablist"
        aria-label="Calculator modes"
        className="flex flex-wrap items-center gap-1.5 rounded-t-[24px] border-b border-border-soft bg-surface-page/80 px-4 py-3 sm:gap-2 sm:rounded-t-[30px] sm:px-7 sm:py-3.5"
      >
        {CALCULATOR_TABS.map(({ id, label, icon: Icon }) => {
          const isActive = activeTab === id
          return (
            <button
              key={id}
              type="button"
              role="tab"
              id={`tab-${id}`}
              aria-selected={isActive}
              aria-controls={`panel-${id}`}
              onClick={() => setActiveTab(id)}
              className={`inline-flex min-h-10 items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all duration-200 sm:px-4 sm:text-sm ${isActive
                ? 'border border-border-badge bg-surface-tint text-brand shadow-sm'
                : 'border border-transparent text-ink-muted hover:bg-surface-soft/70 hover:text-ink'
                }`}
            >
              <Icon
                className={`size-4 shrink-0 ${isActive ? 'text-brand' : 'text-ink-subtle'}`}
              />
              <span>{label}</span>
            </button>
          )
        })}
      </div>

      {/* Active Tab Panel */}
      <div
        role="tabpanel"
        id={`panel-${activeTab}`}
        aria-labelledby={`tab-${activeTab}`}
        className="min-w-0"
      >
        {activeTab === 'love' && (
          <LoveCalculatorTab
            mode={mode}
            firstName={firstName}
            secondName={secondName}
            firstGender={firstGender}
            secondGender={secondGender}
            validationError={validationError}
            previewDetails={previewDetails}
            fullResultHref={fullResultHref}
            onFirstNameChange={onFirstNameChange}
            onSecondNameChange={onSecondNameChange}
            onFirstGenderChange={onFirstGenderChange}
            onSecondGenderChange={onSecondGenderChange}
            onSubmit={onSubmit}
            onReset={onReset}
          />
        )}

        {activeTab === 'zodiac' && <ZodiacCompatibilityTab />}

        {activeTab === 'flames' && <FlamesCalculatorTab />}
      </div>
    </div>
  )
}
