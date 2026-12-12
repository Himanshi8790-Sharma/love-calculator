import { BookOpen, HelpCircle, MessageCircleQuestion, ShieldCheck } from 'lucide-react'
import { SupportHeroLayout } from '@/components/ui/SupportHeroLayout'

const FAQ_TOPICS = [
  { code: '01', label: 'Love Calculator', href: '#faq' },
  { code: '02', label: 'Score Meaning', href: '#faq' },
  { code: '03', label: 'Privacy & Modes', href: '#faq' },
] as const

const FAQ_QUICK_LINKS = [
  {
    title: 'Understanding Love Scores',
    subtitle: 'Learn how names are cleaned and scored',
    href: '/how-it-works',
    Icon: BookOpen,
  },
  {
    title: 'Privacy & Playful Modes',
    subtitle: 'Check Crush, Dating, Zodiac & FLAMES rules',
    href: '#faq',
    Icon: ShieldCheck,
  },
] as const

/** Fold 1 Help Center hero section for the FAQ page. */
export function FaqHeroSection() {
  return (
    <SupportHeroLayout
      badgeLabel="Help Center"
      BadgeIcon={HelpCircle}
      headingLine1="Questions?"
      headingAccent="We've Got Answers."
      description="Find quick and clear answers to common questions about how LoveMeter calculates scores, browser privacy, score bands, Zodiac matches, and FLAMES."
      topicsHeading="Explore Help Topics"
      topics={FAQ_TOPICS}
      cardTitle="How Can We Help?"
      cardSubtitle="Explore helpful answers"
      CardHeaderIcon={MessageCircleQuestion}
      quickLinks={FAQ_QUICK_LINKS}
      footerNote="Clear explanations so every compatibility check stays fun."
    />
  )
}
