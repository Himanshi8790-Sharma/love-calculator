import { HelpCircle, Mail, MessageSquareHeart, Sparkles } from 'lucide-react'
import { SupportHeroLayout } from '@/components/ui/SupportHeroLayout'

const CONTACT_TOPICS = [
  { code: '01', label: 'Bug Reports', href: '#contact-form' },
  { code: '02', label: 'Feature Ideas', href: '#contact-form' },
  { code: '03', label: 'General Support', href: '#contact-form' },
] as const

const CONTACT_QUICK_LINKS = [
  {
    title: 'Send Us a Direct Note',
    subtitle: 'Jump right down to the contact form',
    href: '#contact-form',
    Icon: MessageSquareHeart,
  },
  {
    title: 'Browse Frequently Asked Questions',
    subtitle: 'Get instant answers on scoring and privacy',
    href: '/faq',
    Icon: HelpCircle,
  },
] as const

/** Fold 1 Contact hero section modeled on the Help Center layout. */
export function ContactHeroSection() {
  return (
    <SupportHeroLayout
      badgeLabel="Contact Support"
      BadgeIcon={Mail}
      headingLine1="Questions?"
      headingAccent="Get in Touch."
      description="Have feedback about LoveMeter, spotted a layout issue, or want to suggest a playful new compatibility feature? Send our team a message below."
      topicsHeading="Quick Support Topics"
      topics={CONTACT_TOPICS}
      cardTitle="How Can We Help?"
      cardSubtitle="Reach out anytime"
      CardHeaderIcon={Sparkles}
      quickLinks={CONTACT_QUICK_LINKS}
      footerNote="Friendly replies for feedback, questions, and ideas."
    />
  )
}
