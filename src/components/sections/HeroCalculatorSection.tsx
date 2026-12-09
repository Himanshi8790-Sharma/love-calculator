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
    <section
      id="home"
      className="scroll-mt-24 overflow-hidden border-b border-[#f1dce5] bg-[radial-gradient(ellipse_at_85%_20%,#f9dce7,transparent_58%),linear-gradient(125deg,#fff8f7,#fff0f4)]"
    >
      <div
        className={`${CONTAINER_CLASS} relative grid items-center gap-12 py-14 lg:grid-cols-[1.1fr_1fr] lg:gap-16 lg:py-20`}
      >
        <div className="relative">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#edc6d4] bg-white/70 px-4 py-2 text-sm font-bold text-[#861b41]">
            <HeartIcon className="size-4" /> THE NAME LOVE TEST
          </span>
          <h1 className="mt-6 font-serif text-[clamp(3.3rem,6.3vw,6.2rem)] leading-[.98] tracking-[-.055em]">
            Love Calculator
            <br />
            <em className="font-normal text-[#a12651]">by Name</em>
          </h1>
          <p className="mt-6 max-w-md text-lg leading-8 text-[#674354]">
            Two names. One little spark. Discover your love percentage with a playful
            compatibility test made for the curious and the romantics.
          </p>
          <div className="mt-8 flex flex-wrap gap-x-5 gap-y-3 text-sm font-semibold text-[#714052]">
            {HERO_HIGHLIGHTS.map((highlight) => (
              <span key={highlight} className="flex items-center gap-2">
                <span className="grid size-5 place-items-center rounded-full bg-[#f4d7e2] text-[#861b41]">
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
