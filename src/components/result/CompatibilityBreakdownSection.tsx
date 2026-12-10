'use client'

import { Flame, Infinity as InfinityIcon, PartyPopper, ShieldCheck } from 'lucide-react'
import { useEffect, useState } from 'react'
import { AnimatedCounter } from '@/components/result/AnimatedCounter'
import { Section } from '@/components/ui/Section'
import type { BreakdownMetric } from '@/lib/resultDetails'

const METRIC_ICONS = {
  passion: Flame,
  trust: ShieldCheck,
  fun: PartyPopper,
  longTerm: InfinityIcon,
} as const

type CompatibilityBreakdownSectionProps = {
  breakdown: BreakdownMetric[]
}

export function CompatibilityBreakdownSection({
  breakdown,
}: CompatibilityBreakdownSectionProps) {
  const [filled, setFilled] = useState(false)

  useEffect(() => {
    const raf = requestAnimationFrame(() => setFilled(true))
    return () => cancelAnimationFrame(raf)
  }, [])

  return (
    <Section
      id="compatibility-breakdown"
      tag="Score Insights"
      title="Compatibility Breakdown"
      subtitle="See how your names balance across four core relationship dimensions."
    >
      <div className="mx-auto grid max-w-4xl gap-5 sm:grid-cols-2">
        {breakdown.map((metric) => {
          const Icon = METRIC_ICONS[metric.key]
          return (
            <article
              key={metric.key}
              className="min-w-0 rounded-3xl border border-border-soft bg-surface-card p-6 shadow-card"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-surface-badge text-brand">
                    <Icon className="size-5" />
                  </span>
                  <h3 className="truncate text-base font-bold text-ink sm:text-lg">
                    {metric.label}
                  </h3>
                </div>
                <AnimatedCounter
                  target={metric.score}
                  className="shrink-0 text-xl font-bold text-brand tabular-nums"
                />
              </div>

              <div
                className="mt-4 h-3 w-full overflow-hidden rounded-full bg-surface-pill"
                role="progressbar"
                aria-label={metric.label}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={metric.score}
              >
                <div
                  className="h-full rounded-full bg-gradient-to-r from-brand-accent to-brand transition-[width] duration-1000 ease-out"
                  style={{ width: filled ? `${metric.score}%` : '0%' }}
                />
              </div>

              <p className="mt-3 text-sm leading-6 text-ink-muted">{metric.note}</p>
            </article>
          )
        })}
      </div>
    </Section>
  )
}
