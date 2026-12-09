import type { FormEvent } from 'react'
import { CalculatorCard } from '@/components/CalculatorCard'
import { HeartIcon } from '@/components/icons/HeartIcon'
import { HeroFlourish } from '@/components/icons/HeroFlourish'
import { CONTAINER_CLASS, HERO_HIGHLIGHTS } from '@/data/content'
import type { CalculatorMode } from '@/lib/calculator'

type HeroCalculatorSectionProps = {
  mode: CalculatorMode
  firstName: string
  secondName: string
  pair: string
  score: number | null
  onFirstNameChange: (value: string) => void
  onSecondNameChange: (value: string) => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
}

export function HeroCalculatorSection(props: HeroCalculatorSectionProps) {
  return (
    <section className="overflow-hidden border-b border-border-hero bg-[radial-gradient(ellipse_at_85%_20%,#f9dce7,transparent_58%),linear-gradient(125deg,#fff8f7,#fff0f4)]">
      <div
        className={`${CONTAINER_CLASS} relative grid items-center gap-8 py-10 sm:gap-10 sm:py-16 lg:grid-cols-[1.1fr_1fr] lg:gap-16 lg:py-20`}
      >
        <div className="relative min-w-0">
          <span className="inline-flex max-w-full items-center gap-2 rounded-full border border-border-badge bg-white/75 px-3.5 py-1.5 text-xs font-bold tracking-wide text-brand sm:px-4 sm:py-2 sm:text-sm">
            <HeartIcon className="size-4 shrink-0" /> THE NAME LOVE TEST
          </span>
          <h1 className="mt-5 break-words text-[2.25rem] font-bold leading-[1.08] tracking-[-0.03em] text-ink sm:mt-6 sm:text-6xl lg:text-[4.25rem]">
            Love Calculator
            <br />
            <em className="font-semibold italic text-brand-accent">by Name</em>
          </h1>
          <p className="mt-4 max-w-md text-base leading-7 text-ink-muted sm:mt-5 sm:text-lg sm:leading-8">
            Two names. One little spark. Discover your love percentage with a playful
            compatibility test made for the curious and the romantics.
          </p>
          <div className="mt-6 flex flex-wrap gap-x-5 gap-y-3 text-sm font-semibold text-ink-subtle sm:mt-7">
            {HERO_HIGHLIGHTS.map((highlight) => (
              <span key={highlight} className="flex items-center gap-2">
                <span className="grid size-5 shrink-0 place-items-center rounded-full bg-surface-check text-brand">
                  ✓
                </span>
                {highlight}
              </span>
            ))}
          </div>
          <HeroFlourish />
        </div>

        <CalculatorCard {...props} />
      </div>
    </section>
  )
}
