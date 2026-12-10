'use client'

import { useEffect, useState } from 'react'

type AnimatedCounterProps = {
  target: number
  durationMs?: number
  suffix?: string
  className?: string
}

export function AnimatedCounter({
  target,
  durationMs = 900,
  suffix = '%',
  className = '',
}: AnimatedCounterProps) {
  const [value, setValue] = useState(0)

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (prefersReduced) {
      setValue(target)
      return
    }

    let rafId = 0
    const start = performance.now()

    function step(now: number) {
      const elapsed = now - start
      const progress = Math.min(1, elapsed / durationMs)
      const eased = 1 - Math.pow(1 - progress, 3)
      setValue(Math.round(eased * target))
      if (progress < 1) {
        rafId = requestAnimationFrame(step)
      }
    }

    rafId = requestAnimationFrame(step)
    return () => cancelAnimationFrame(rafId)
  }, [target, durationMs])

  return (
    <span className={className}>
      {value}
      {suffix}
    </span>
  )
}
