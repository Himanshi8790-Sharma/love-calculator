import { MODE_BAND_MESSAGES } from '@/data/content'

export type CalculatorMode =
  | 'Love'
  | 'Crush'
  | 'Dating'
  | 'Marriage'
  | 'Friendship'

export function parseCalculatorMode(value?: string | null): CalculatorMode {
  switch (value?.toLowerCase()) {
    case 'crush':
      return 'Crush'
    case 'dating':
      return 'Dating'
    case 'marriage':
      return 'Marriage'
    case 'friends':
    case 'friendship':
      return 'Friendship'
    default:
      return 'Love'
  }
}

export function getModeSlug(mode: CalculatorMode): string {
  switch (mode) {
    case 'Crush':
      return 'crush'
    case 'Dating':
      return 'dating'
    case 'Marriage':
      return 'marriage'
    case 'Friendship':
      return 'friendship'
    default:
      return 'love'
  }
}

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
  return MODE_BAND_MESSAGES[mode][bandIndex]
}
