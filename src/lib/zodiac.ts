export const ZODIAC_SIGNS = [
  'Aries',
  'Taurus',
  'Gemini',
  'Cancer',
  'Leo',
  'Virgo',
  'Libra',
  'Scorpio',
  'Sagittarius',
  'Capricorn',
  'Aquarius',
  'Pisces',
] as const

export type ZodiacSign = (typeof ZODIAC_SIGNS)[number]
export type ZodiacElement = 'Fire' | 'Earth' | 'Air' | 'Water'

type SignMeta = {
  element: ZodiacElement
  dates: string
  planet: string
  trait: string
}

export const ZODIAC_META: Record<ZodiacSign, SignMeta> = {
  Aries: { element: 'Fire', dates: 'Mar 21 – Apr 19', planet: 'Mars', trait: 'Bold' },
  Taurus: { element: 'Earth', dates: 'Apr 20 – May 20', planet: 'Venus', trait: 'Devoted' },
  Gemini: { element: 'Air', dates: 'May 21 – Jun 20', planet: 'Mercury', trait: 'Witty' },
  Cancer: { element: 'Water', dates: 'Jun 21 – Jul 22', planet: 'Moon', trait: 'Caring' },
  Leo: { element: 'Fire', dates: 'Jul 23 – Aug 22', planet: 'Sun', trait: 'Radiant' },
  Virgo: { element: 'Earth', dates: 'Aug 23 – Sep 22', planet: 'Mercury', trait: 'Thoughtful' },
  Libra: { element: 'Air', dates: 'Sep 23 – Oct 22', planet: 'Venus', trait: 'Charming' },
  Scorpio: { element: 'Water', dates: 'Oct 23 – Nov 21', planet: 'Pluto', trait: 'Magnetic' },
  Sagittarius: { element: 'Fire', dates: 'Nov 22 – Dec 21', planet: 'Jupiter', trait: 'Adventurous' },
  Capricorn: { element: 'Earth', dates: 'Dec 22 – Jan 19', planet: 'Saturn', trait: 'Steady' },
  Aquarius: { element: 'Air', dates: 'Jan 20 – Feb 18', planet: 'Uranus', trait: 'Original' },
  Pisces: { element: 'Water', dates: 'Feb 19 – Mar 20', planet: 'Neptune', trait: 'Dreamy' },
}

export type ZodiacResultDetails = {
  yourSign: ZodiacSign
  theirSign: ZodiacSign
  overallScore: number
  matchTitle: string
  summaryDescription: string
  elementLabel: string
  elementSummary: string
  vibes: string[]
  breakdown: Array<{ label: string; score: number }>
  strength: string
  growthTip: string
  dateVibe: string
}

export function parseZodiacSign(value: string | null | undefined, fallback: ZodiacSign): ZodiacSign {
  if (!value) return fallback
  const found = ZODIAC_SIGNS.find((sign) => sign.toLowerCase() === value.toLowerCase())
  return found ?? fallback
}

function hashPair(a: string, b: string, salt: string): number {
  const key = JSON.stringify([a, b].sort().concat(salt))
  return (
    Array.from(key).reduce(
      (h, ch) => Math.imul(h ^ ch.codePointAt(0)!, 16777619),
      2166136261,
    ) >>> 0
  )
}

function getElementSynergy(e1: ZodiacElement, e2: ZodiacElement) {
  if (e1 === e2) {
    return {
      base: 84,
      spread: 11,
      label: `${e1} & ${e2}`,
      summary: `Shared ${e1.toLowerCase()} instincts create instant comfort and mutual understanding.`,
    }
  }
  const pair = [e1, e2].sort().join('+')
  if (pair === 'Air+Fire' || pair === 'Earth+Water') {
    return {
      base: 86,
      spread: 11,
      label: `${e1} & ${e2}`,
      summary: `${e1} and ${e2} naturally amplify each other with balanced, magnetic chemistry.`,
    }
  }
  return {
    base: 64,
    spread: 16,
    label: `${e1} & ${e2}`,
    summary: `${e1} meets ${e2}—contrasting rhythms spark curiosity and fresh perspectives.`,
  }
}

export function getZodiacResult(yourSign: ZodiacSign, theirSign: ZodiacSign): ZodiacResultDetails {
  const meta1 = ZODIAC_META[yourSign]
  const meta2 = ZODIAC_META[theirSign]
  const synergy = getElementSynergy(meta1.element, meta2.element)

  const seed = hashPair(yourSign, theirSign, 'zodiac-score')
  const overallScore = Math.max(45, Math.min(97, synergy.base + (seed % synergy.spread)))

  const matchTitle =
    overallScore >= 88
      ? 'Cosmic Soulmates'
      : overallScore >= 76
        ? 'Starlit Chemistry'
        : overallScore >= 64
          ? 'Curious Sparks'
          : 'Playful Opposites'

  const summaryDescription =
    overallScore >= 82
      ? `${yourSign} and ${theirSign} share effortless cosmic flow, warm affection, and lively momentum.`
      : `${yourSign} and ${theirSign} blend distinct energies that keep conversations surprising and memorable.`

  const vibes = Array.from(new Set([meta1.trait, meta2.trait, overallScore >= 80 ? 'Harmonious' : 'Intriguing']))

  const clamp = (n: number) => Math.max(38, Math.min(99, n))
  const breakdown = [
    {
      label: 'Romance',
      score: clamp(overallScore + ((hashPair(yourSign, theirSign, 'rom') % 15) - 7)),
    },
    {
      label: 'Communication',
      score: clamp(overallScore + ((hashPair(yourSign, theirSign, 'com') % 17) - 8)),
    },
    {
      label: 'Trust',
      score: clamp(overallScore + ((hashPair(yourSign, theirSign, 'tru') % 13) - 6)),
    },
    {
      label: 'Emotional Bond',
      score: clamp(overallScore + ((hashPair(yourSign, theirSign, 'emo') % 15) - 7)),
    },
  ]

  const strengths = [
    `Combining ${meta1.planet} drive with ${meta2.planet} warmth makes teamwork feel natural.`,
    `Both signs appreciate genuine gestures and memorable shared experiences.`,
    `Mutual curiosity helps turn everyday plans into exciting adventures.`,
  ]
  const tips = [
    `Leave room for both ${yourSign}’s pace and ${theirSign}’s way of unwinding.`,
    `Open, playful honesty keeps small misunderstandings lighthearted.`,
    `Celebrate your differences—they are what keep the spark fresh.`,
  ]
  const dateVibes = [
    `Stargazing rooftop dinner with slow playlists and dessert.`,
    `Scenic weekend drive followed by coffee at a cozy hidden café.`,
    `Sunset boardwalk walk and spontaneous late-night conversation.`,
  ]

  return {
    yourSign,
    theirSign,
    overallScore,
    matchTitle,
    summaryDescription,
    elementLabel: synergy.label,
    elementSummary: synergy.summary,
    vibes,
    breakdown,
    strength: strengths[hashPair(yourSign, theirSign, 'str') % strengths.length],
    growthTip: tips[hashPair(yourSign, theirSign, 'tip') % tips.length],
    dateVibe: dateVibes[hashPair(yourSign, theirSign, 'date') % dateVibes.length],
  }
}
