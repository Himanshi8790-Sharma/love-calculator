import type { CalculatorMode } from '@/lib/calculator'

export const CONTAINER_CLASS = 'mx-auto max-w-[1216px] px-4 sm:px-6'
export const PRIMARY_BUTTON_BASE_CLASS =
  'min-h-12 items-center justify-center gap-2 rounded-full bg-brand px-6 font-semibold text-white transition hover:bg-brand-hover'
export const PRIMARY_BUTTON_CLASS = `inline-flex ${PRIMARY_BUTTON_BASE_CLASS}`

// export const NAV_LINKS = [
//   { label: 'Home', href: '/' },
//   { label: 'Calculator', href: '/calculator' },
//   { label: 'How It Works', href: '/how-it-works' },
//   { label: 'About Us', href: '/about' },
//   { label: 'Blog', href: '/blog' },
// ] as const
export const NAV_LINKS = [
  { label: 'Home', href: '/' },
  {
    label: 'Calculator',
    href: '/calculator',
    children: [
      {
        label: 'Zodiac Compatibility Calculator',
        href: '/zodiac-compatibility-calculator',
      },
      {
        label: 'FLAMES Calculator',
        href: '/flames-calculator',
      },
    ],
  },
  { label: 'How It Works', href: '/how-it-works' },
  { label: 'About Us', href: '/about' },
  { label: 'Blog', href: '/blog' },
] as const

export const LOVE_SCORE_BANDS = [
  { range: '0–39%', label: 'A little mystery' },
  { range: '40–69%', label: 'A growing spark' },
  { range: '70–89%', label: 'Quite the connection' },
  { range: '90–100%', label: 'Made of magic' },
] as const

export const MODE_BAND_MESSAGES: Record<CalculatorMode, readonly [string, string, string, string]> = {
  Love: ['A little mystery', 'A growing spark', 'Quite the connection', 'Made of magic'],
  Crush: ['Secretly intriguing', 'Sweet daydream vibes', 'Butterflies incoming', 'Total crush magic'],
  Dating: ['Just getting started', 'Fun date chemistry', 'Serious couple energy', 'Unstoppable match'],
  Marriage: ['A charming surprise', 'Steadily in sync', 'Built to last', 'Forever-after material'],
  Friendship: ['An unexpected duo', 'A friendship in bloom', 'Better together', 'Bestie energy'],
}

export const MODE_SECOND_LABELS: Record<CalculatorMode, string> = {
  Love: 'Their name',
  Crush: 'Your crush’s name',
  Dating: 'Your partner’s name',
  Marriage: 'Your partner’s name',
  Friendship: 'Your friend’s name',
}

export const HERO_HIGHLIGHTS = [
  'Free to use',
  'Instant results',
  'Just for fun',
] as const

export const HOW_IT_WORKS_STEPS = [
  {
    step: 'Step 1',
    title: 'Enter Your Names',
    text: "Enter your name and your partner's or crush's name.",
    icon: 'users',
  },
  {
    step: 'Step 2',
    title: 'Calculate Love Percentage',
    text: "Click the calculate button to process both names using the calculator's formula.",
    icon: 'sparkles',
  },
  {
    step: 'Step 3',
    title: 'Discover Your Result',
    text: 'Get an instant love percentage and a playful compatibility message.',
    icon: 'heart',
  },
] as const

export const WHY_USE_FEATURES = [
  {
    title: 'Instant & Free Results',
    text: 'Calculate your love percentage in less than a second with zero sign-ups, fees, or waiting.',
    icon: 'bolt',
  },
  {
    title: 'Private by Design',
    text: 'All name calculations happen directly inside your browser session—nothing is stored or shared.',
    icon: 'lock',
  },
  {
    title: 'Clean & Intuitive UI',
    text: 'Designed for effortless playfulness on mobile, tablet, and desktop without distracting clutter.',
    icon: 'layout',
  },
  {
    title: 'Consistent Every Time',
    text: 'The same pair of names always gives the exact same percentage, even if you swap their order.',
    icon: 'clock',
  },
  {
    title: 'Multiple Match Modes',
    text: 'Explore Love, Crush, Dating, Marriage, and Friends calculators tailored to every kind of bond.',
    icon: 'layers',
  },
  {
    title: 'Built Just for Fun',
    text: 'Lighthearted compatibility messages you can share with a crush, partner, or best friend.',
    icon: 'shield',
  },
] as const

export const FORMULA_GUIDE_ITEMS = [
  {
    icon: 'clock',
    title: 'How does the name compatibility score get calculated?',
    paragraphs: [
      'We standardize capitalization, normalize accented characters, and clean up extra spacing, then sort both names alphabetically before running a repeatable text hash. That turns any two names into a consistent score from 0% to 100%.',
      'Because both names are sorted before hashing, swapping the order—like typing Alex & Jamie or Jamie & Alex—always produces the exact same percentage.',
    ],
  },
  {
    icon: 'book',
    title: 'How do Crush, Dating, Marriage, and Friends modes differ?',
    paragraphs: [
      'Selecting a different calculator mode includes that mode in the calculation key alongside your names, giving each relationship context its own unique percentage and tailored playful message.',
      'Whether you are testing a new crush or checking bestie energy with a close friend, scores are generated purely for entertainment and never measure real-life feelings or relationship outcomes.',
    ],
  },
] as const

export const RELATED_CALCULATORS: ReadonlyArray<{
  mode?: CalculatorMode
  title: string
  description: string
  href: string
  icon: 'users' | 'heart' | 'zodiac' | 'flame'
}> = [
  {
    mode: 'Love',
    title: 'Love',
    description: 'Discover a playful love percentage and see what your names reveal about your connection.',
    href: '/calculator?mode=love',
    icon: 'heart',
  },
  {
    mode: 'Friendship',
    title: 'Friendship',
    description: 'Check your friendship compatibility and discover the fun connection between two friends.',
    href: '/calculator?mode=friendship',
    icon: 'users',
  },
  {
    title: 'Zodiac Compatibility',
    description: 'Explore zodiac signs and discover how well two personalities align astrologically.',
    href: '/zodiac-compatibility-calculator',
    icon: 'zodiac',
  },
  {
    title: 'FLAMES',
    description: 'Try the classic FLAMES name game and discover your fun relationship result.',
    href: '/flames-calculator',
    icon: 'flame',
  },
]

export const ABOUT_FEATURES = [
  {
    title: 'Instant & free',
    text: 'Get a result in seconds, without creating an account.',
  },
  {
    title: 'Private by design',
    text: 'Names are processed on your device and aren’t saved by the calculator.',
  },
  {
    title: 'Made for everyone',
    text: 'Try any pair of names, in any order, across every relationship mode.',
  },
] as const

export const FAQ_ITEMS = [
  {
    question: 'Is the Love Calculator accurate?',
    answer:
      'No. It’s a name-based game, not a scientific test of your relationship.',
  },
  {
    question: 'Will I get the same score every time?',
    answer:
      'Yes, the same pair and calculator mode give the same score, even when you swap the names.',
  },
  {
    question: 'Are my names saved?',
    answer:
      'No. Names are held temporarily on the page and cleared when you reload.',
  },
  {
    question: 'Can I try Crush, Dating, Marriage, or Friends modes?',
    answer:
      'Yes! Pick any option from Related Love Calculators or switch modes directly on the calculator page.',
  },
] as const

export const TESTIMONIALS = [
  {
    quote:
      'Tried this with my partner on date night and we got 94%—so clean, fast, and genuinely fun to play around with.',
    name: 'Ananya & Kabir',
    tag: '94% • Made of magic',
  },
  {
    quote:
      'Love how we got the exact same score even when we flipped our names around. My friends and I tested the whole group chat!',
    name: 'Maya R.',
    tag: 'Friends Mode • Bestie energy',
  },
  {
    quote:
      'Simple, fast, and no annoying sign-ups or popups. Easily the prettiest love calculator I have used online.',
    name: 'Liam T.',
    tag: 'Crush Mode • Verified fan',
  },
  {
    quote:
      'We used the Dating and Marriage modes on our anniversary for a laugh and loved how cute and instant the results felt.',
    name: 'Riya & Aarav',
    tag: '88% • Quite the connection',
  },
  {
    quote:
      'Works smoothly on my phone without any clutter. Super fun icebreaker whenever friends hang out together.',
    name: 'Noah K.',
    tag: 'Dating Mode • Fun date chemistry',
  },
] as const

export const FOOTER_INFO_ITEMS = [
  {
    label: 'Contact',
    text: 'Email hello@lovecalculatorname.com.co with questions or feedback.',
    email: 'hello@lovecalculatorname.com.co',
  },
  {
    label: 'Privacy Policy',
    text: 'The calculator processes names locally and does not store or submit them.',
  },
  {
    label: 'Terms',
    text: 'Use this free tool for personal entertainment. Results are not guarantees or advice.',
  },
  {
    label: 'Disclaimer',
    text: 'Scores do not predict relationship outcomes or measure compatibility.',
  },
] as const
