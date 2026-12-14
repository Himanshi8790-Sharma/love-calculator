import {
  type CalculatorMode,
  type Gender,
  buildCoupleKey,
  calculateCompatibilityHash,
  getBandIndex,
  getCompatibilityMessage,
  getScoreFromHash,
} from '@/lib/calculator'
import { generateShipName } from '@/lib/shipName'

export type BreakdownMetric = {
  key: 'passion' | 'trust' | 'fun' | 'longTerm'
  label: string
  score: number
  note: string
}

export type EnergyMetric = {
  key: 'romance' | 'friendship' | 'adventure' | 'peace'
  label: string
  score: number
  description: string
}

export type PersonalityTrait = {
  name: string
  description: string
}

export type LuckyColor = {
  name: string
  hex: string
  meaning: string
}

export type LuckySymbol = {
  key: 'infinity' | 'sparkle' | 'compass' | 'sun' | 'moon' | 'feather'
  name: string
  meaning: string
}

export type SpiritAnimal = {
  key: 'swan' | 'fox' | 'dolphin' | 'wolf' | 'butterfly' | 'owl'
  name: string
  tagline: string
  description: string
}

export type TimelineMilestone = {
  period: string
  title: string
  description: string
}

export type LoveResultDetails = {
  firstName: string
  secondName: string
  firstGender: Gender
  secondGender: Gender
  mode: CalculatorMode
  shipName: string
  overallScore: number
  bandLabel: string
  summaryDescription: string
  personalitySummary: string
  personalityTraits: PersonalityTrait[]
  breakdown: BreakdownMetric[]
  luckyColor: LuckyColor
  luckyDay: { day: string; tip: string }
  luckySymbol: LuckySymbol
  predictions: {
    outlook: { oneYear: string; fiveYears: string; lifetime: string }
    firstMeetingVibe: string
    anniversaryForecast: string
    travelDestination: string
    dateIdea: string
    spiritAnimal: SpiritAnimal
  }
  energies: EnergyMetric[]
  timeline: TimelineMilestone[]
}

function hashSalt(
  firstName: string,
  secondName: string,
  mode: CalculatorMode,
  salt: string,
  firstGender: Gender,
  secondGender: Gender,
): number {
  const baseKey = buildCoupleKey(firstName, secondName, mode, firstGender, secondGender)
  const key = `${baseKey}:${salt}`

  return (
    Array.from(key).reduce(
      (hash, char) => Math.imul(hash ^ char.codePointAt(0)!, 16777619),
      2166136261,
    ) >>> 0
  )
}

function coordinatedScore(overallScore: number, seed: number, spread = 14): number {
  const offset = (seed % (spread * 2 + 1)) - spread
  return Math.max(18, Math.min(99, overallScore + offset))
}

function pick<T>(items: readonly T[], seed: number): T {
  return items[seed % items.length]
}

const SUMMARY_BY_BAND: Record<number, readonly string[]> = {
  0: [
    'An intriguing, unexpected pairing with plenty of mystery left to uncover together.',
    'Opposite sparks can create the funniest surprises when curiosity leads the way.',
  ],
  1: [
    'A warm, growing spark with effortless conversation and room to blossom even brighter.',
    'There is a sweet natural rhythm between you two that shines brightest in shared moments.',
  ],
  2: [
    'Quite the connection! Your names click with balanced warmth, laughter, and steady chemistry.',
    'Strong mutual vibes—you bring out each other’s playful energy while keeping things grounded.',
  ],
  3: [
    'Pure magic! Your names harmonize with standout romance, laughter, and unforgettable chemistry.',
    'A rare, radiant match full of effortless affection, shared adventures, and lasting warmth.',
  ],
}

const PERSONALITY_POOL: readonly PersonalityTrait[] = [
  { name: 'Romantic', description: 'Thoughtful gestures and heartfelt notes come naturally.' },
  { name: 'Adventurous', description: 'Always up for spontaneous detours and new memories.' },
  { name: 'Caring', description: 'Quick to notice the little things that brighten the day.' },
  { name: 'Playful', description: 'Inside jokes and effortless laughter keep energy light.' },
  { name: 'Loyal', description: 'Steady support through every season and milestone.' },
  { name: 'Creative', description: 'Turns ordinary evenings into stories worth retelling.' },
  { name: 'Warmhearted', description: 'Easygoing comfort that makes every space feel like home.' },
  { name: 'Curious', description: 'Endless late-night talks and shared discoveries.' },
]

const LUCKY_COLORS: readonly LuckyColor[] = [
  { name: 'Rose Crimson', hex: '#861b41', meaning: 'Deep affection, warmth, and bold devotion.' },
  { name: 'Blush Peony', hex: '#d46a8e', meaning: 'Soft romance, sweetness, and joyful harmony.' },
  { name: 'Sunset Coral', hex: '#e07a5f', meaning: 'Playful energy, excitement, and shared adventure.' },
  { name: 'Velvet Plum', hex: '#6a2c53', meaning: 'Mystery, intuition, and magnetic chemistry.' },
  { name: 'Champagne Gold', hex: '#c89b54', meaning: 'Celebration, optimism, and timeless charm.' },
  { name: 'Berry Wine', hex: '#9a2450', meaning: 'Passionate connection and lasting loyalty.' },
]

const LUCKY_DAYS: readonly { day: string; tip: string }[] = [
  { day: 'Friday', tip: 'Ideal for spontaneous dinner plans and music-filled evenings.' },
  { day: 'Saturday', tip: 'Made for long weekend coffee walks and day trips.' },
  { day: 'Sunday', tip: 'Cozy mornings, slow playlists, and unhurried talks.' },
  { day: 'Wednesday', tip: 'Midweek surprise messages keep the spark glowing.' },
  { day: 'Thursday', tip: 'Great for trying a brand-new spot together.' },
]

const LUCKY_SYMBOLS: readonly LuckySymbol[] = [
  { key: 'infinity', name: 'Twin Infinity', meaning: 'Endless curiosity and a bond that keeps evolving.' },
  { key: 'sparkle', name: 'North Star', meaning: 'Bright moments that guide you back to laughter.' },
  { key: 'compass', name: 'Golden Compass', meaning: 'Shared direction and excitement for what comes next.' },
  { key: 'sun', name: 'Warm Sunburst', meaning: 'Radiant positivity and uplifting everyday energy.' },
  { key: 'moon', name: 'Crescent Moon', meaning: 'Quiet understanding and dreamy late-night talks.' },
  { key: 'feather', name: 'Rose Feather', meaning: 'Gentle kindness and lighthearted grace together.' },
]

const SPIRIT_ANIMALS: readonly SpiritAnimal[] = [
  {
    key: 'swan',
    name: 'Graceful Swans',
    tagline: 'Devoted & Serene',
    description: 'Calm, loyal, and drawn to meaningful gestures that stand the test of time.',
  },
  {
    key: 'fox',
    name: 'Clever Foxes',
    tagline: 'Playful & Witty',
    description: 'Quick with banter, curious by nature, and always finding clever ways to smile.',
  },
  {
    key: 'dolphin',
    name: 'Ocean Dolphins',
    tagline: 'Joyful & In Sync',
    description: 'High-spirited teammates who thrive on laughter, movement, and shared energy.',
  },
  {
    key: 'wolf',
    name: 'Loyal Wolves',
    tagline: 'Protective & Steadfast',
    description: 'Deeply supportive partners who have each other’s backs in every chapter.',
  },
  {
    key: 'butterfly',
    name: 'Monarch Butterflies',
    tagline: 'Bright & Transformative',
    description: 'Inspiring each other to grow, explore, and savor every colorful moment.',
  },
  {
    key: 'owl',
    name: 'Stargazer Owls',
    tagline: 'Wise & Attentive',
    description: 'Great listeners who love quiet nights, deep talks, and thoughtful surprises.',
  },
]

const TRAVEL_DESTINATIONS: readonly string[] = [
  'Amalfi Coast, Italy — cliffside sunsets & lemon groves',
  'Kyoto, Japan — lantern-lit alleys & serene gardens',
  'Santorini, Greece — whitewashed terraces above the sea',
  'Paris, France — riverside cafés & moonlit strolls',
  'Udaipur, India — shimmering lakes & palace rooftops',
  'Swiss Alps — cozy chalets & panoramic train rides',
]

const DATE_IDEAS: readonly string[] = [
  'Golden-hour picnic with handwritten playlist picks and favorite desserts',
  'Sunset rooftop dinner followed by a late-night gelato walk',
  'Weekend pottery or cooking class where laughter beats perfection',
  'Stargazing drive with warm blankets, thermoses, and acoustic tunes',
  'Bookstore treasure hunt picking out a surprise read for each other',
]

const FIRST_MEETING_VIBES: readonly string[] = [
  'Instant eye contact followed by a conversation that makes time fly.',
  'Easygoing smiles and effortless banter that feels surprisingly familiar.',
  'A playful spark of curiosity that leaves both of you smiling afterward.',
  'Warm, comfortable energy where awkward silences barely stand a chance.',
]

const ANNIVERSARY_FORECASTS: readonly string[] = [
  'Candlelit toast, heartfelt handwritten cards, and a spontaneous weekend getaway.',
  'Recreating your favorite shared memory with a celebratory twist and dessert.',
  'A surprise photo book of favorite moments paired with live music under the stars.',
  'Cozy celebration filled with inside jokes, favorite food, and big future plans.',
]

export function getLoveResultDetails(
  firstName: string,
  secondName: string,
  mode: CalculatorMode,
  firstGender: Gender = 'male',
  secondGender: Gender = 'female',
): LoveResultDetails {
  const mainHash = calculateCompatibilityHash(
    firstName,
    secondName,
    mode,
    firstGender,
    secondGender,
  )
  const overallScore = getScoreFromHash(mainHash) ?? 0
  const bandIndex = getBandIndex(overallScore)
  const bandLabel = getCompatibilityMessage(mode, overallScore)

  const summarySeed = hashSalt(firstName, secondName, mode, 'summary', firstGender, secondGender)
  const summaryDescription = pick(SUMMARY_BY_BAND[bandIndex], summarySeed)

  const traitSeed = hashSalt(firstName, secondName, mode, 'traits', firstGender, secondGender)
  const personalityTraits: PersonalityTrait[] = []
  for (let i = 0; i < 4; i++) {
    const candidate = PERSONALITY_POOL[(traitSeed + i * 3) % PERSONALITY_POOL.length]
    if (!personalityTraits.some((item) => item.name === candidate.name)) {
      personalityTraits.push(candidate)
    }
  }

  const pairTone =
    firstGender !== secondGender
      ? 'balanced yin-yang chemistry'
      : 'mirrored, intuitive understanding'

  const personalitySummary = `${firstName.trim()} & ${secondName.trim()} blend ${personalityTraits
    .slice(0, 3)
    .map((t) => t.name.toLowerCase())
    .join(', ')} energy with ${pairTone}.`

  const passionScore = coordinatedScore(
    overallScore,
    hashSalt(firstName, secondName, mode, 'passion', firstGender, secondGender),
    13,
  )
  const trustScore = coordinatedScore(
    overallScore,
    hashSalt(firstName, secondName, mode, 'trust', firstGender, secondGender),
    11,
  )
  const funScore = coordinatedScore(
    overallScore,
    hashSalt(firstName, secondName, mode, 'fun', firstGender, secondGender),
    14,
  )
  const longTermScore = coordinatedScore(
    overallScore,
    hashSalt(firstName, secondName, mode, 'longTerm', firstGender, secondGender),
    10,
  )

  const breakdown: BreakdownMetric[] = [
    {
      key: 'passion',
      label: 'Passion',
      score: passionScore,
      note: passionScore >= 75 ? 'Magnetic warmth and expressive chemistry.' : 'Playful spark that grows with time.',
    },
    {
      key: 'trust',
      label: 'Trust',
      score: trustScore,
      note: trustScore >= 75 ? 'Easy honesty and reassuring steadiness.' : 'Room to build deeper understanding.',
    },
    {
      key: 'fun',
      label: 'Fun',
      score: funScore,
      note: funScore >= 75 ? 'Shared humor keeps every day lively.' : 'Unexpected moments bring great laughs.',
    },
    {
      key: 'longTerm',
      label: 'Long-Term Compatibility',
      score: longTermScore,
      note: longTermScore >= 75 ? 'Strong harmony for future milestones.' : 'Curiosity and patience lead the journey.',
    },
  ]

  const luckyColor = pick(
    LUCKY_COLORS,
    hashSalt(firstName, secondName, mode, 'color', firstGender, secondGender),
  )
  const luckyDay = pick(
    LUCKY_DAYS,
    hashSalt(firstName, secondName, mode, 'day', firstGender, secondGender),
  )
  const luckySymbol = pick(
    LUCKY_SYMBOLS,
    hashSalt(firstName, secondName, mode, 'symbol', firstGender, secondGender),
  )
  const spiritAnimal = pick(
    SPIRIT_ANIMALS,
    hashSalt(firstName, secondName, mode, 'animal', firstGender, secondGender),
  )
  const travelDestination = pick(
    TRAVEL_DESTINATIONS,
    hashSalt(firstName, secondName, mode, 'travel', firstGender, secondGender),
  )
  const dateIdea = pick(
    DATE_IDEAS,
    hashSalt(firstName, secondName, mode, 'date', firstGender, secondGender),
  )
  const firstMeetingVibe = pick(
    FIRST_MEETING_VIBES,
    hashSalt(firstName, secondName, mode, 'vibe', firstGender, secondGender),
  )
  const anniversaryForecast = pick(
    ANNIVERSARY_FORECASTS,
    hashSalt(firstName, secondName, mode, 'anniversary', firstGender, secondGender),
  )

  const energies: EnergyMetric[] = [
    {
      key: 'romance',
      label: 'Romance Energy',
      score: coordinatedScore(
        overallScore,
        hashSalt(firstName, secondName, mode, 'e-romance', firstGender, secondGender),
        12,
      ),
      description: 'Sweet gestures, warm glances, and affectionate moments.',
    },
    {
      key: 'friendship',
      label: 'Friendship Energy',
      score: coordinatedScore(
        overallScore,
        hashSalt(firstName, secondName, mode, 'e-friend', firstGender, secondGender),
        12,
      ),
      description: 'Best-friend comfort, inside jokes, and easy honesty.',
    },
    {
      key: 'adventure',
      label: 'Adventure Energy',
      score: coordinatedScore(
        overallScore,
        hashSalt(firstName, secondName, mode, 'e-adv', firstGender, secondGender),
        14,
      ),
      description: 'Spontaneous plans, travel dreams, and fresh experiences.',
    },
    {
      key: 'peace',
      label: 'Peace Energy',
      score: coordinatedScore(
        overallScore,
        hashSalt(firstName, secondName, mode, 'e-peace', firstGender, secondGender),
        11,
      ),
      description: 'Calm presence, reassurance, and feeling truly understood.',
    },
  ]

  const outlook =
    bandIndex >= 2
      ? {
          oneYear: 'Effortless rhythm and memorable first milestones.',
          fiveYears: 'Shared traditions, bigger adventures, and strong teamwork.',
          lifetime: 'Warm companionship built on laughter and mutual care.',
        }
      : bandIndex === 1
        ? {
            oneYear: 'Curiosity turns into favorite weekly routines.',
            fiveYears: 'Deeper trust and playful surprises keep things bright.',
            lifetime: 'A steady bond that grows richer with every chapter.',
          }
        : {
            oneYear: 'Lighthearted discovery and unexpected common ground.',
            fiveYears: 'Funny stories and creative ways of staying connected.',
            lifetime: 'An unpredictable, charming dynamic all your own.',
          }

  const timeline: TimelineMilestone[] = [
    {
      period: '1 Year',
      title: 'The Spark & Shared Routines',
      description:
        bandIndex >= 2
          ? 'Inside jokes feel second nature and favorite weekend rituals take shape.'
          : 'You discover what makes each other laugh and build playful new habits.',
    },
    {
      period: '3 Years',
      title: 'Deeper Rhythm & Adventures',
      description:
        bandIndex >= 2
          ? 'Travel snapshots, effortless teamwork, and calm confidence together.'
          : 'Shared experiences turn initial curiosity into stronger mutual trust.',
    },
    {
      period: '5 Years',
      title: 'Signature Traditions',
      description:
        bandIndex >= 2
          ? 'Big dreams feel closer with steady support and celebratory milestones.'
          : 'Memorable anniversaries and a comforting rhythm that feels uniquely yours.',
    },
    {
      period: '10+ Years',
      title: 'Timeless Companionship',
      description:
        bandIndex >= 2
          ? 'Looking back on a decade of warmth, loyalty, and enduring chemistry.'
          : 'Years of stories, shared growth, and a smile whenever you look back.',
    },
  ]

  const shipName = generateShipName(firstName, secondName)

  return {
    firstName,
    secondName,
    firstGender,
    secondGender,
    mode,
    shipName,
    overallScore,
    bandLabel,
    summaryDescription,
    personalitySummary,
    personalityTraits,
    breakdown,
    luckyColor,
    luckyDay,
    luckySymbol,
    predictions: {
      outlook,
      firstMeetingVibe,
      anniversaryForecast,
      travelDestination,
      dateIdea,
      spiritAnimal,
    },
    energies,
    timeline,
  }
}
