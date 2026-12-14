import { generateShipName } from '@/lib/shipName'

export type FlamesLetter = 'F' | 'L' | 'A' | 'M' | 'E' | 'S'

export const FLAMES_LETTERS: readonly FlamesLetter[] = ['F', 'L', 'A', 'M', 'E', 'S']

export const FLAMES_SCORE_PERCENT: Record<FlamesLetter, number> = {
  F: 82,
  L: 94,
  A: 88,
  M: 96,
  E: 74,
  S: 80,
}

export type LetterChip = {
  char: string
  cancelled: boolean
}

export type FlamesOutcome = {
  letter: FlamesLetter
  title: string
  badge: string
  summary: string
  vibeTraits: [string, string]
  prediction: string
}

export type FlamesResultDetails = {
  firstName: string
  secondName: string
  shipName: string
  outcome: FlamesOutcome
  remainingCount: number
  cancelledCount: number
  eliminationOrder: FlamesLetter[]
}

export const FLAMES_OUTCOMES: Record<FlamesLetter, FlamesOutcome> = {
  F: {
    letter: 'F',
    title: 'Friends',
    badge: 'True Companions',
    summary: 'Easygoing laughter, effortless trust, and the kind of bond that feels instantly comfortable.',
    vibeTraits: ['Loyal', 'Effortless'],
    prediction: 'Always up for inside jokes, late-night chats, and having each other’s backs.',
  },
  L: {
    letter: 'L',
    title: 'Lovers',
    badge: 'Romantic Spark',
    summary: 'Classic hearts-fluttering chemistry with sweet affection and undeniable attraction.',
    vibeTraits: ['Romantic', 'Magnetic'],
    prediction: 'Thoughtful surprises and memorable dates come naturally whenever you two team up.',
  },
  A: {
    letter: 'A',
    title: 'Affection',
    badge: 'Warm & Sweet',
    summary: 'Gentle care, warm compliments, and soft-hearted fondness in every small gesture.',
    vibeTraits: ['Caring', 'Warmhearted'],
    prediction: 'Even the simplest coffee run feels brighter when shared together.',
  },
  M: {
    letter: 'M',
    title: 'Marriage',
    badge: 'Forever Vibes',
    summary: 'Deeply grounded harmony with long-term loyalty and timeless partner energy.',
    vibeTraits: ['Devoted', 'Balanced'],
    prediction: 'Built for shared traditions, cozy weekends, and big future milestones.',
  },
  E: {
    letter: 'E',
    title: 'Enemies',
    badge: 'Playful Rivals',
    summary: 'Fiery teasing and witty banter—you love challenging each other just to spark a smile.',
    vibeTraits: ['Spirited', 'Witty'],
    prediction: 'Sharp comebacks and playful debates make sure things are never boring.',
  },
  S: {
    letter: 'S',
    title: 'Siblings',
    badge: 'Kindred Spirits',
    summary: 'Protective, teasing, and fiercely supportive—like lifelong family at heart.',
    vibeTraits: ['Protective', 'Playful'],
    prediction: 'Honest advice, goofy laughs, and unwavering loyalty through every season.',
  },
}

function extractLetters(name: string): string[] {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z]/g, '')
    .split('')
}

export function traceLetterCancellation(
  nameA: string,
  nameB: string,
): {
  chipsA: LetterChip[]
  chipsB: LetterChip[]
} {
  const lettersA = extractLetters(nameA).map((c) => c.toUpperCase())
  const lettersB = extractLetters(nameB).map((c) => c.toUpperCase())
  const usedB = new Array<boolean>(lettersB.length).fill(false)

  const chipsA = lettersA.map((ch) => {
    const matchIndex = lettersB.findIndex((other, idx) => !usedB[idx] && other === ch)
    if (matchIndex !== -1) {
      usedB[matchIndex] = true
      return { char: ch, cancelled: true }
    }
    return { char: ch, cancelled: false }
  })

  const chipsB = lettersB.map((ch, idx) => ({
    char: ch,
    cancelled: usedB[idx],
  }))

  return { chipsA, chipsB }
}

export function calculateFlamesResult(firstName: string, secondName: string): FlamesResultDetails {
  const lettersA = extractLetters(firstName)
  const lettersB = extractLetters(secondName)

  const poolB = [...lettersB]
  let cancelledPairs = 0
  let remainingA = 0

  for (const ch of lettersA) {
    const idx = poolB.indexOf(ch)
    if (idx !== -1) {
      poolB.splice(idx, 1)
      cancelledPairs += 1
    } else {
      remainingA += 1
    }
  }

  const remainingCount = remainingA + poolB.length
  const stepCount = remainingCount > 0 ? remainingCount : 6

  const circle: FlamesLetter[] = ['F', 'L', 'A', 'M', 'E', 'S']
  const eliminationOrder: FlamesLetter[] = []
  let pointer = 0

  while (circle.length > 1) {
    pointer = (pointer + stepCount - 1) % circle.length
    const [removed] = circle.splice(pointer, 1)
    eliminationOrder.push(removed)
    if (pointer === circle.length) pointer = 0
  }

  const winner = circle[0]

  return {
    firstName,
    secondName,
    shipName: generateShipName(firstName, secondName),
    outcome: FLAMES_OUTCOMES[winner],
    remainingCount,
    cancelledCount: cancelledPairs * 2,
    eliminationOrder,
  }
}
