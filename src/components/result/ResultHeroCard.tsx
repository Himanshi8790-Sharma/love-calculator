// 'use client'

// import { Heart, RotateCcw, Sparkles, Star } from 'lucide-react'
// import Link from 'next/link'
// import { useEffect, useState } from 'react'
// import { AnimatedCounter } from '@/components/result/AnimatedCounter'
// import { CONTAINER_CLASS, MODE_SECOND_LABELS, PRIMARY_BUTTON_CLASS } from '@/data/content'
// import { getStarRating } from '@/lib/calculator'
// import type { LoveResultDetails } from '@/lib/resultDetails'

// type ResultHeroCardProps = {
//   details: LoveResultDetails
// }

// export function ResultHeroCard({ details }: ResultHeroCardProps) {
//   const [animatedFill, setAnimatedFill] = useState(0)

//   useEffect(() => {
//     const raf = requestAnimationFrame(() => {
//       setAnimatedFill(details.overallScore)
//     })
//     return () => cancelAnimationFrame(raf)
//   }, [details.overallScore])

//   const radius = 84
//   const circumference = 2 * Math.PI * radius
//   const strokeDashoffset = circumference - (animatedFill / 100) * circumference

//   return (
//     <section className="overflow-hidden border-b border-border-hero bg-[radial-gradient(ellipse_at_85%_20%,#f9dce7,transparent_58%),linear-gradient(125deg,#fff8f7,#fff0f4)]">
//       <div className={`${CONTAINER_CLASS} py-10 `}>
//         <div className="mx-auto max-w-4xl min-w-0 rounded-[26px] border border-white bg-surface-card p-5 shadow-calculator sm:rounded-[32px] sm:p-10">
//           <div className="flex flex-col items-center text-center">
//             <span className="inline-flex max-w-full items-center gap-2 rounded-full border border-border-badge bg-surface-tint px-4 py-1.5 text-xs font-bold tracking-wider text-brand uppercase sm:text-sm">
//               <Sparkles className="size-4 shrink-0" />
//               <span>{details.mode} Compatibility Result</span>
//             </span>

//             <h1 className="mt-5 break-words text-3xl font-bold leading-tight tracking-tight text-ink sm:text-5xl">
//               <span className="whitespace-pre-wrap [overflow-wrap:anywhere]">
//                 {details.firstName}
//               </span>{' '}
//               <span className="mx-1 inline-flex align-middle text-brand" aria-hidden="true">
//                 <Heart className="size-7 fill-current sm:size-9" />
//               </span>{' '}
//               <span className="whitespace-pre-wrap [overflow-wrap:anywhere]">
//                 {details.secondName}
//               </span>
//             </h1>

//             {/* <div className="mt-5 grid w-full max-w-xl gap-3 sm:grid-cols-2">
//               <div className="min-w-0 rounded-2xl border border-border-soft bg-surface-input px-4 py-3 text-center">
//                 <p className="text-[11px] font-bold tracking-wider text-ink-subtle uppercase">
//                   Your Name
//                 </p>
//                 <p className="mt-1 whitespace-pre-wrap font-semibold text-ink [overflow-wrap:anywhere]">
//                   {details.firstName}
//                 </p>
//                 <span className="mt-1.5 inline-block rounded-full bg-surface-pill px-2.5 py-0.5 text-[11px] font-semibold capitalize text-brand">
//                   {details.firstGender}
//                 </span>
//               </div>
//               <div className="min-w-0 rounded-2xl border border-border-soft bg-surface-input px-4 py-3 text-center">
//                 <p className="text-[11px] font-bold tracking-wider text-ink-subtle uppercase">
//                   {MODE_SECOND_LABELS[details.mode]}
//                 </p>
//                 <p className="mt-1 whitespace-pre-wrap font-semibold text-ink [overflow-wrap:anywhere]">
//                   {details.secondName}
//                 </p>
//                 <span className="mt-1.5 inline-block rounded-full bg-surface-pill px-2.5 py-0.5 text-[11px] font-semibold capitalize text-brand">
//                   {details.secondGender}
//                 </span>
//               </div>
//             </div> */}

//             {details.shipName && (
//               <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-border-badge bg-surface-tint px-4 py-1.5 text-sm font-semibold text-ink">
//                 <span className="text-brand">Ship Name:</span>
//                 <span className="font-bold">{details.shipName}</span>
//               </div>
//             )}

//             {/* Animated Circular Progress Meter */}
//             <div className="relative mt-8 grid size-52 place-items-center sm:size-60">
//               <span
//                 aria-hidden="true"
//                 className="pointer-events-none absolute inset-3 rounded-full bg-surface-tint/80 blur-sm"
//               />
//               <svg
//                 viewBox="0 0 200 200"
//                 className="relative size-full -rotate-90 drop-shadow-sm"
//                 role="img"
//                 aria-label={`${details.overallScore}% ${details.mode} compatibility score`}
//               >
//                 <defs>
//                   <linearGradient id="resultHeroGradient" x1="0%" y1="0%" x2="100%" y2="0%">
//                     <stop offset="0%" stopColor="#a12651" />
//                     <stop offset="100%" stopColor="#861b41" />
//                   </linearGradient>
//                 </defs>
//                 <circle
//                   cx="100"
//                   cy="100"
//                   r={radius}
//                   fill="none"
//                   stroke="#fbe6ee"
//                   strokeWidth="14"
//                 />
//                 <circle
//                   cx="100"
//                   cy="100"
//                   r={radius}
//                   fill="none"
//                   stroke="url(#resultHeroGradient)"
//                   strokeWidth="14"
//                   strokeLinecap="round"
//                   strokeDasharray={circumference}
//                   strokeDashoffset={strokeDashoffset}
//                   className="transition-[stroke-dashoffset] duration-1000 ease-out"
//                 />
//               </svg>
//               <div className="absolute inset-0 flex flex-col items-center justify-center rounded-full p-4">
//                 <Heart className="size-6 animate-pulse fill-brand text-brand sm:size-7" />
//                 <AnimatedCounter
//                   target={details.overallScore}
//                   className="mt-1 text-4xl font-extrabold tracking-tight text-brand sm:text-5xl"
//                 />
//                 <span className="mt-0.5 text-xs font-semibold text-ink-subtle">
//                   Match Score
//                 </span>
//               </div>
//             </div>

//             <div className="mt-6 max-w-xl rounded-2xl border border-border-soft bg-surface-tint px-5 py-4 sm:px-7 sm:py-5">
//               <div
//                 className="mb-2 flex items-center justify-center gap-1 text-brand"
//                 aria-label={`${getStarRating(details.overallScore)} out of 5 stars`}
//               >
//                 {Array.from({ length: 5 }).map((_, index) => {
//                   const filled = index < getStarRating(details.overallScore)
//                   return (
//                     <Star
//                       key={index}
//                       className={`size-4 ${filled ? 'fill-brand text-brand' : 'text-border-badge'}`}
//                       aria-hidden="true"
//                     />
//                   )
//                 })}
//               </div>
//               <p className="text-xl font-bold text-brand sm:text-2xl">
//                 {details.bandLabel}!
//               </p>
//               <p className="mt-2 text-sm leading-6 text-ink-muted sm:text-base sm:leading-7">
//                 {details.summaryDescription}
//               </p>
//             </div>

//             <div className="mt-7 flex w-full flex-col items-center justify-center gap-3 sm:flex-row">
//               <Link
//                 href="/"
//                 className={`${PRIMARY_BUTTON_CLASS} w-full px-7 py-3.5 text-center text-sm sm:w-auto sm:text-base`}
//               >
//                 <RotateCcw className="size-4 shrink-0" />
//                 <span>Calculate Again</span>
//               </Link>
//               <a
//                 href="#share-result"
//                 className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-border-badge bg-surface-page px-6 text-sm font-semibold text-brand transition hover:bg-surface-soft sm:w-auto sm:text-base"
//               >
//                 <Sparkles className="size-4 shrink-0" />
//                 <span>Share Result</span>
//               </a>
//             </div>

//             <p className="mt-5 text-xs text-ink-muted sm:text-sm">
//               ♡ Just for fun — this score is generated for lighthearted entertainment, not
//               relationship advice.
//             </p>
//           </div>
//         </div>
//       </div>
//     </section>
//   )
// }
'use client'

import { Heart, RotateCcw, Sparkles, Star } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { AnimatedCounter } from '@/components/result/AnimatedCounter'
import { CONTAINER_CLASS, PRIMARY_BUTTON_CLASS } from '@/data/content'
import { getStarRating } from '@/lib/calculator'
import type { LoveResultDetails } from '@/lib/resultDetails'

type ResultHeroCardProps = {
  details: LoveResultDetails
}

export function ResultHeroCard({ details }: ResultHeroCardProps) {
  const [animatedFill, setAnimatedFill] = useState(0)

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      setAnimatedFill(details.overallScore)
    })
    return () => cancelAnimationFrame(raf)
  }, [details.overallScore])

  const radius = 84
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference - (animatedFill / 100) * circumference

  return (
    <section className="overflow-hidden border-b border-border-hero bg-[radial-gradient(ellipse_at_85%_20%,#f9dce7,transparent_58%),linear-gradient(125deg,#fff8f7,#fff0f4)]">
      <div className={`${CONTAINER_CLASS} py-5 sm:py-6`}>
        <div className="mx-auto max-w-4xl min-w-0 rounded-[26px] border border-white bg-surface-card p-4 shadow-calculator sm:rounded-[32px] sm:p-6 lg:p-7">
          <div className="flex flex-col items-center text-center">

            <span className="inline-flex max-w-full items-center gap-2 rounded-full border border-border-badge bg-surface-tint px-3.5 py-1 text-xs font-bold tracking-wider text-brand uppercase sm:text-sm">
              <Sparkles className="size-4 shrink-0" />
              <span>{details.mode} Compatibility Result</span>
            </span>

            <h1 className="mt-3 break-words text-2xl font-bold leading-tight tracking-tight text-ink sm:mt-4 sm:text-4xl lg:text-5xl">
              <span className="whitespace-pre-wrap [overflow-wrap:anywhere]">
                {details.firstName}
              </span>{' '}
              <span className="mx-1 inline-flex align-middle text-brand" aria-hidden="true">
                <Heart className="size-6 fill-current sm:size-8" />
              </span>{' '}
              <span className="whitespace-pre-wrap [overflow-wrap:anywhere]">
                {details.secondName}
              </span>
            </h1>

            {details.shipName && (
              <div className="mt-2.5 inline-flex items-center gap-2 rounded-full border border-border-badge bg-surface-tint px-3.5 py-1 text-xs font-semibold text-ink sm:text-sm">
                <span className="text-brand">Ship Name:</span>
                <span className="font-bold">{details.shipName}</span>
              </div>
            )}

            {/* Animated Circular Progress Meter */}
            <div className="relative mt-4 grid size-40 place-items-center sm:mt-5 sm:size-48 lg:size-52">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-3 rounded-full bg-surface-tint/80 blur-sm"
              />
              <svg
                viewBox="0 0 200 200"
                className="relative size-full -rotate-90 drop-shadow-sm"
                role="img"
                aria-label={`${details.overallScore}% ${details.mode} compatibility score`}
              >
                <defs>
                  <linearGradient id="resultHeroGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#a12651" />
                    <stop offset="100%" stopColor="#861b41" />
                  </linearGradient>
                </defs>

                <circle
                  cx="100"
                  cy="100"
                  r={radius}
                  fill="none"
                  stroke="#fbe6ee"
                  strokeWidth="14"
                />

                <circle
                  cx="100"
                  cy="100"
                  r={radius}
                  fill="none"
                  stroke="url(#resultHeroGradient)"
                  strokeWidth="14"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  className="transition-[stroke-dashoffset] duration-1000 ease-out"
                />
              </svg>

              <div className="absolute inset-0 flex flex-col items-center justify-center rounded-full p-4">
                <Heart className="size-5 animate-pulse fill-brand text-brand sm:size-6" />
                <AnimatedCounter
                  target={details.overallScore}
                  className="mt-1 text-3xl font-extrabold tracking-tight text-brand sm:text-4xl lg:text-5xl"
                />
                <span className="mt-0.5 text-[11px] font-semibold text-ink-subtle sm:text-xs">
                  Match Score
                </span>
              </div>
            </div>

            {/* Compatibility Summary */}
            <div className="mt-3 w-full max-w-xl rounded-2xl border border-border-soft bg-surface-tint px-4 py-3 sm:mt-4 sm:px-6 sm:py-4">
              <div
                className="mb-1.5 flex items-center justify-center gap-1 text-brand"
                aria-label={`${getStarRating(details.overallScore)} out of 5 stars`}
              >
                {Array.from({ length: 5 }).map((_, index) => {
                  const filled = index < getStarRating(details.overallScore)
                  return (
                    <Star
                      key={index}
                      className={`size-3.5 ${filled ? 'fill-brand text-brand' : 'text-border-badge'}`}
                      aria-hidden="true"
                    />
                  )
                })}
              </div>

              <p className="text-lg font-bold text-brand sm:text-xl">
                {details.bandLabel}!
              </p>

              <p className="mt-1.5 text-xs leading-5 text-ink-muted sm:text-sm sm:leading-6">
                {details.summaryDescription}
              </p>
            </div>

            {/* Action Buttons */}
            <div className="mt-4 flex w-full flex-col items-center justify-center gap-2.5 sm:mt-5 sm:flex-row">
              <Link
                href="/"
                className={`${PRIMARY_BUTTON_CLASS} w-full px-6 py-2.5 text-center text-sm sm:w-auto`}
              >
                <RotateCcw className="size-4 shrink-0" />
                <span>Calculate Again</span>
              </Link>

              <a
                href="#share-result"
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-border-badge bg-surface-page px-6 text-sm font-semibold text-brand transition hover:bg-surface-soft sm:w-auto"
              >
                <Sparkles className="size-4 shrink-0" />
                <span>Share Result</span>
              </a>
            </div>

            <p className="mt-3 text-[10px] leading-4 text-ink-muted sm:mt-4 sm:text-xs">
              ♡ Just for fun — this score is generated for lighthearted entertainment, not
              relationship advice.
            </p>

          </div>
        </div>
      </div>
    </section>
  )
}
