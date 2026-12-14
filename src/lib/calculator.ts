import { MODE_BAND_MESSAGES } from '@/data/content'

export type CalculatorMode =
  | 'Love'
  | 'Crush'
  | 'Dating'
  | 'Marriage'
  | 'Friendship'

export type Gender = 'male' | 'female'

export function parseGender(value?: string | null, fallback: Gender = 'male'): Gender {
  if (value?.toLowerCase() === 'female') return 'female'
  if (value?.toLowerCase() === 'male') return 'male'
  return fallback
}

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

function normalizeName(name: string): string {
  const withoutAccents = name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
  const lettersOnly = withoutAccents.replace(/[^\p{L}\s]/gu, ' ').trim().replace(/\s+/g, ' ')
  return lettersOnly || withoutAccents.trim().replace(/\s+/g, ' ')
}

export function countNameLetters(name: string): number {
  return (name.match(/\p{L}/gu) ?? []).length
}

export function validateCoupleNames(firstName: string, secondName: string): string | null {
  const trimmedFirst = firstName.trim()
  const trimmedSecond = secondName.trim()

  if (!trimmedFirst || !trimmedSecond) {
    return 'Please enter both names to calculate your score.'
  }

  if (countNameLetters(trimmedFirst) < 2 || countNameLetters(trimmedSecond) < 2) {
    return 'Please enter full names (at least 2 letters each).'
  }

  return null
}

export function getStarRating(score: number): number {
  if (score <= 0) return 0
  if (score < 40) return 2
  if (score < 70) return 3
  if (score < 90) return 4
  return 5
}

export function buildCoupleKey(
  firstName: string,
  secondName: string,
  mode: CalculatorMode,
  firstGender?: Gender,
  secondGender?: Gender,
): string {
  const entries = [
    { name: normalizeName(firstName), gender: firstGender ?? '' },
    { name: normalizeName(secondName), gender: secondGender ?? '' },
  ].sort((a, b) => a.name.localeCompare(b.name) || a.gender.localeCompare(b.gender))

  return JSON.stringify({ entries, mode })
}

export function calculateCompatibilityHash(
  firstName: string,
  secondName: string,
  mode: CalculatorMode,
  firstGender?: Gender,
  secondGender?: Gender,
): number {
  const key =
    firstGender && secondGender
      ? buildCoupleKey(firstName, secondName, mode, firstGender, secondGender)
      : JSON.stringify([normalizeName(firstName), normalizeName(secondName)].sort().concat(mode))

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
