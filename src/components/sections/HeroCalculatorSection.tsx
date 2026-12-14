import type { FormEvent } from 'react'
import { CalculatorCard } from '@/components/CalculatorCard'
import { HeartIcon } from '@/components/icons/HeartIcon'
import { CONTAINER_CLASS, HERO_HIGHLIGHTS } from '@/data/content'
import type { CalculatorMode, Gender } from '@/lib/calculator'
import type { LoveResultDetails } from '@/lib/resultDetails'

type HeroCalculatorSectionProps = {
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

export function HeroCalculatorSection(props: HeroCalculatorSectionProps) {
  return (
    <section className="overflow-hidden border-b border-border-hero bg-[radial-gradient(ellipse_at_85%_20%,#f9dce7,transparent_58%),linear-gradient(125deg,#fff8f7,#fff0f4)]">
      <div className={`${CONTAINER_CLASS} py-10 `}>
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex max-w-full items-center gap-2 rounded-full border border-border-badge bg-white/75 px-3.5 py-1.5 text-xs font-bold tracking-wide text-brand sm:px-4 sm:py-2 sm:text-sm">
            <HeartIcon className="size-4 shrink-0" /> LOVE CALCULATOR
          </span>
          <h1 className="mt-4 break-words text-[2.25rem] font-bold leading-[1.08] tracking-[-0.03em] text-ink sm:text-5xl lg:text-6xl">
            Love Calculator <em className="font-semibold italic text-brand-accent">by Name</em>
          </h1>
          <p className="mx-auto mt-3.5 max-w-xl text-base leading-7 text-ink-muted sm:text-lg">
            Enter two names and find out your love percentage in seconds. Our free Love Calculator is a fun true love calculator for people who are curious and romantic. Useful as a love name test, a love generator for crushes and a fun soulmate check. 
          </p>
          {/* <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2.5 text-sm font-semibold text-ink-subtle">
            {HERO_HIGHLIGHTS.map((highlight) => (
              <span key={highlight} className="flex items-center gap-2">
                <span className="grid size-5 shrink-0 place-items-center rounded-full bg-surface-check text-brand">
                  ✓
                </span>
                {highlight}
              </span>
            ))}
          </div> */}
        </div>

        <div className="mt-3">
          <CalculatorCard {...props} />
        </div>
      </div>
    </section>
  )
}
