import { FRIENDSHIP_BAND_LABELS, LOVE_SCORE_BANDS } from '@/data/content'

export type CalculatorMode = 'Love' | 'Friendship'

export function calculateCompatibilityHash(
  firstName: string,
  secondName: string,
  mode: CalculatorMode,
): number {
  const key = JSON.stringify(
    [firstName, secondName]
      .map((name) => name.trim().normalize('NFC').toLowerCase().replace(/\s+/g, ' '))
      .sort()
      .concat(mode),
  )

  return (
    Array.from(key).reduce(
      (hash, char) => Math.imul(hash ^ char.codePointAt(0)!, 16777619),
      2166136261,
    ) >>> 0
  )
}

export function getScoreFromHash(hash: number | null): number | null {
  return hash === null ? null : hash % 101
}

export function getBandIndex(score: number | null): number {
  if (score === null) return 0
  if (score < 40) return 0
  if (score < 70) return 1
  if (score < 90) return 2
  return 3
}

export function getCompatibilityMessage(mode: CalculatorMode, score: number): string {
  const bandIndex = getBandIndex(score)
  return mode === 'Love'
    ? LOVE_SCORE_BANDS[bandIndex].label
    : FRIENDSHIP_BAND_LABELS[bandIndex]
}
