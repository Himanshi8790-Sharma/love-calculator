'use client'

import { Compass, Heart, Leaf, Users } from 'lucide-react'
import { useEffect, useState } from 'react'
import { AnimatedCounter } from '@/components/result/AnimatedCounter'
import { Section } from '@/components/ui/Section'
import type { EnergyMetric } from '@/lib/resultDetails'

const ENERGY_ICONS = {
  romance: Heart,
  friendship: Users,
  adventure: Compass,
  peace: Leaf,
} as const

type EnergyBalanceSectionProps = {
  energies: EnergyMetric[]
}

export function EnergyBalanceSection({ energies }: EnergyBalanceSectionProps) {
  const [filled, setFilled] = useState(false)

  useEffect(() => {
    const raf = requestAnimationFrame(() => setFilled(true))
    return () => cancelAnimationFrame(raf)
  }, [])

  const radius = 34
  const circumference = 2 * Math.PI * radius

  return (
    <div className="bg-surface-soft">
      <Section
        id="energy-balance"
        tag="Your Dynamic Mix"
        title="Relationship Energy Balance"
        subtitle="Every connection blends romance, friendship, adventure, and calm in its own way."
      >
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {energies.map((energy) => {
            const Icon = ENERGY_ICONS[energy.key]
            const offset = circumference - ((filled ? energy.score : 0) / 100) * circumference
            return (
              <article
                key={energy.key}
                className="flex min-w-0 flex-col items-center rounded-3xl border border-border-soft bg-surface-card p-6 text-center shadow-card transition hover:-translate-y-0.5"
              >
                <div className="relative grid size-24 place-items-center">
                  <svg
                    viewBox="0 0 84 84"
                    className="size-full -rotate-90"
                    aria-hidden="true"
                  >
                    <circle
                      cx="42"
                      cy="42"
                      r={radius}
                      fill="none"
                      stroke="#fbe6ee"
                      strokeWidth="7"
                    />
                    <circle
                      cx="42"
                      cy="42"
                      r={radius}
                      fill="none"
                      stroke="#861b41"
                      strokeWidth="7"
                      strokeLinecap="round"
                      strokeDasharray={circumference}
                      strokeDashoffset={offset}
                      className="transition-[stroke-dashoffset] duration-1000 ease-out"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <AnimatedCounter
                      target={energy.score}
                      className="text-lg font-bold text-brand tabular-nums"
                    />
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-center gap-2">
                  <Icon className="size-4 shrink-0 text-brand" />
                  <h3 className="text-base font-bold text-ink">{energy.label}</h3>
                </div>
                <p className="mt-2 text-sm leading-6 text-ink-muted">{energy.description}</p>
              </article>
            )
          })}
        </div>
      </Section>
    </div>
  )
}
