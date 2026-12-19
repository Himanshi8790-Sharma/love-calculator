'use client'

import { useEffect, useMemo, useState, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'

type HeartSurpriseProps = {
  trigger: number
}

type HeartStyle = CSSProperties & {
  '--heart-drift-mid-x': string
  '--heart-drift-x': string
  '--heart-rise-mid': string
  '--heart-rise-three-quarter': string
  '--heart-rise-full': string
  '--heart-rotation': string
}

const HEART_COLORS = ['#e34b72', '#f08aaa', '#c93462', '#fff8fb', '#dc5d80']

function createHearts(seed: number) {
  let value = (seed * 9301 + 49297) % 233280
  const random = () => {
    value = (value * 9301 + 49297) % 233280
    return value / 233280
  }

  return Array.from({ length: 18 }, (_, index) => {
    const drift = Math.round(random() * 110 - 55)
    const rise = Math.round(random() * 150 + 90)
    const delay = random() * 0.12

    const style: HeartStyle = {
      left: `${Math.round(random() * 94 + 3)}%`,
      top: `${Math.round(random() * 92 + 4)}%`,
      color: HEART_COLORS[Math.floor(random() * HEART_COLORS.length)],
      fontSize: `${Math.round(random() * 26 + 16)}px`,
      animationDuration: `${(random() * 0.3 + 1.55).toFixed(2)}s`,
      animationDelay: `${delay.toFixed(2)}s`,
      '--heart-drift-mid-x': `${Math.round(drift * 0.35)}px`,
      '--heart-drift-x': `${drift}px`,
      '--heart-rise-mid': `${-Math.round(rise * 0.4)}px`,
      '--heart-rise-three-quarter': `${-Math.round(rise * 0.75)}px`,
      '--heart-rise-full': `${-rise}px`,
      '--heart-rotation': `${Math.round(random() * 34 - 17)}deg`,
    }

    return { id: `${seed}-${index}`, style }
  })
}

export function HeartSurprise({ trigger }: HeartSurpriseProps) {
  const [visible, setVisible] = useState(true)
  const hearts = useMemo(() => createHearts(trigger), [trigger])

  useEffect(() => {
    const timeoutId = window.setTimeout(() => setVisible(false), 2000)
    return () => window.clearTimeout(timeoutId)
  }, [trigger])

  if (!visible || typeof document === 'undefined') return null

  return createPortal(
    <div className="heart-celebration" aria-hidden="true">
      {hearts.map(({ id, style }) => (
        <span key={id} className="heart-celebration__heart" style={style}>
          ♥
        </span>
      ))}
    </div>,
    document.body,
  )
}
