import type { CalculatorMode } from '@/lib/calculator'

export const CONTAINER_CLASS = 'mx-auto max-w-[1216px] px-6'
export const PRIMARY_BUTTON_CLASS =
  'inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#861b41] px-6 font-semibold text-white transition hover:bg-[#68122f]'

export const NAV_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'Love Calculator', href: '/calculator' },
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

export const FRIENDSHIP_BAND_LABELS = [
  'An unexpected duo',
  'A friendship in bloom',
  'Better together',
  'Bestie energy',
] as const

export const HERO_HIGHLIGHTS = [
  'Free to use',
  'Instant results',
  'Just for fun',
] as const

export const HOW_IT_WORKS_STEPS = [
  {
    title: 'Enter two names',
    text: 'Try your name and a partner, a crush, or even a fictional favorite.',
  },
  {
    title: 'Calculate your match',
    text: 'The Love Calculator by Name turns your pair into a repeatable percentage.',
  },
  {
    title: 'Enjoy the result',
    text: 'Read your playful match message and see where your score lands.',
  },
] as const

export const ABOUT_FEATURES = [
  {
    title: 'Instant & free',
    text: 'Get a result in seconds, without an account.',
  },
  {
    title: 'Private by design',
    text: 'Names are processed on your device and aren’t saved by the calculator.',
  },
  {
    title: 'Made for everyone',
    text: 'Try any pair of names, in any order.',
  },
] as const

export const RELATED_CALCULATORS: ReadonlyArray<{
  mode: CalculatorMode
  description: string
}> = [
  { mode: 'Love', description: 'See the spark between two names.' },
  { mode: 'Friendship', description: 'See what your bestie pairing scores.' },
]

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
    question: 'Can I try it with a friend?',
    answer:
      'Yes. Choose the Friendship Calculator in Related Calculators to get a friendship-themed result.',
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
