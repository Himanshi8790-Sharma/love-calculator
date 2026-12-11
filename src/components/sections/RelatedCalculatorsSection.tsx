// 'use client'

// import Link from 'next/link'
// import { HeartIcon } from '@/components/icons/HeartIcon'
// import { Section } from '@/components/ui/Section'
// import { PRIMARY_BUTTON_CLASS, RELATED_CALCULATORS } from '@/data/content'
// import type { CalculatorMode } from '@/lib/calculator'

// type RelatedCalculatorsSectionProps = {
//   onSelectMode?: (mode: CalculatorMode) => void
// }

// export function RelatedCalculatorsSection({
//   onSelectMode,
// }: RelatedCalculatorsSectionProps) {
//   return (
//     <div className="bg-surface-soft">
//       <Section
//         id="related"
//         tag="More to explore"
//         title="Related Love Calculators"
//         subtitle="Pick a relationship vibe and test any pair of names."
//       >
//         <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
//           {RELATED_CALCULATORS.map(({ mode, title, description, href }) => (
//             <article
//               key={title}
//               className="flex min-w-0 flex-col justify-between rounded-3xl border border-border-soft bg-surface-card p-6 shadow-card transition hover:-translate-y-0.5"
//             >
//               <div>
//                 <span className="grid size-11 place-items-center rounded-xl bg-surface-badge text-brand">
//                   <HeartIcon className="size-5" />
//                 </span>
//                 <h3 className="mt-4 text-xl font-bold text-ink">{title} Calculator</h3>
//                 <p className="mt-2 mb-5 text-sm leading-6 text-ink-muted">{description}</p>
//               </div>
//               <Link
//                 className={`${PRIMARY_BUTTON_CLASS} w-full px-4 text-center text-sm sm:px-6`}
//                 href={href}
//                 onClick={onSelectMode ? () => onSelectMode(mode) : undefined}
//               >
//                 Try {title} →
//               </Link>
//             </article>
//           ))}
//         </div>
//       </Section>
//     </div>
//   )
// }
'use client'

import Link from 'next/link'
import { UsersRound, Heart, Sparkles, Flame } from 'lucide-react'
import { Section } from '@/components/ui/Section'
import { PRIMARY_BUTTON_CLASS, RELATED_CALCULATORS } from '@/data/content'
import type { CalculatorMode } from '@/lib/calculator'

export type RelatedCalculatorCard = {
  mode?: CalculatorMode
  title: string
  heading?: string
  description: string
  buttonLabel?: string
  href: string
  icon: 'users' | 'heart' | 'zodiac' | 'flame'
}

type RelatedCalculatorsSectionProps = {
  onSelectMode?: (mode: CalculatorMode) => void
  excludeTitle?: string
  customCards?: readonly RelatedCalculatorCard[]
  background?: 'soft' | 'page'
  tag?: string
  title?: string
  subtitle?: string
}

const CALCULATOR_ICONS = {
  users: UsersRound,
  heart: Heart,
  zodiac: Sparkles,
  flame: Flame,
}

export function RelatedCalculatorsSection({
  onSelectMode,
  excludeTitle,
  customCards,
  background = 'soft',
  tag = 'EXPLORE MORE ABOUT LOVE CALCULATOR',
  title = 'Different Modes Of Love Calculator You Must Try',
  subtitle = 'Choose a relationship mode and check the love percentage for any two names.',
}: RelatedCalculatorsSectionProps) {
  const items: readonly RelatedCalculatorCard[] = customCards
    ? customCards
    : excludeTitle
      ? RELATED_CALCULATORS.filter((item) => item.title !== excludeTitle)
      : RELATED_CALCULATORS

  const gridColsClass =
    items.length === 3 ? 'grid gap-5 md:grid-cols-3' : 'grid gap-5 sm:grid-cols-2 lg:grid-cols-4'

  const content = (
    <Section id="related" tag={tag} title={title} subtitle={subtitle}>
      <div className={gridColsClass}>
        {items.map(({ mode, title: cardTitle, heading, description, buttonLabel, href, icon }) => {
          const Icon = CALCULATOR_ICONS[icon]

          return (
            <article
              key={heading ?? cardTitle}
              className="flex min-w-0 flex-col justify-between rounded-3xl border border-border-soft bg-surface-card p-6 shadow-card transition hover:-translate-y-0.5"
            >
              <div>
                <span className="grid size-11 place-items-center rounded-xl bg-surface-badge text-brand">
                  <Icon className="size-5" strokeWidth={1.8} />
                </span>

                <h3 className="mt-4 text-xl font-bold text-ink">
                  {heading ?? `${cardTitle} Calculator`}
                </h3>

                <p className="mt-2 mb-5 text-sm leading-6 text-ink-muted">{description}</p>
              </div>

              <Link
                className={`${PRIMARY_BUTTON_CLASS} w-full px-4 text-center text-sm sm:px-4`}
                href={href}
                onClick={mode && onSelectMode ? () => onSelectMode(mode) : undefined}
              >
                {buttonLabel ?? `Try ${cardTitle} →`}
              </Link>
            </article>
          )
        })}
      </div>
    </Section>
  )

  return background === 'soft' ? <div className="bg-surface-soft">{content}</div> : content
}