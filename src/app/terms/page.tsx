import type { Metadata } from 'next'
import {
  InfoPageShell,
  LegalDocumentBody,
  type LegalSectionItem,
} from '@/components/ui/InfoPageShell'

export const metadata: Metadata = {
  title: 'Terms and Conditions | LoveMeter',
  description:
    'Review the Terms and Conditions governing your access to and use of LoveMeter’s compatibility calculators and content.',
}

const TERMS_SECTIONS: readonly LegalSectionItem[] = [
  {
    heading: '1. Acceptance of Terms',
    paragraphs: [
      'By accessing or using LoveMeter, you agree to comply with and be bound by these Terms and Conditions. If you do not agree with any part of these terms, please discontinue using the website.',
    ],
  },
  {
    heading: '2. Entertainment Service',
    paragraphs: [
      'LoveMeter provides free, browser-based tools including the Love Calculator, Crush/Dating/Marriage/Friends modes, Zodiac Compatibility Calculator, and FLAMES Calculator.',
      'All percentages, personality traits, predictions, and messages are generated solely for lighthearted entertainment and social fun.',
    ],
  },
  {
    heading: '3. Acceptable Use',
    paragraphs: ['You agree to use LoveMeter responsibly and lawfully. Specifically, you agree not to:'],
    bullets: [
      'Use automated bots, scrapers, or excessive requests that disrupt site performance.',
      'Attempt to interfere with security controls, hosting infrastructure, or site code.',
      'Misrepresent LoveMeter scores as scientific, medical, legal, or professional counseling.',
    ],
  },
  {
    heading: '4. Intellectual Property',
    paragraphs: [
      'All original website copy, interface layouts, branding, graphics, and source code on LoveMeter are owned by or licensed to LoveMeter. You are welcome to share result links or screenshots for personal, non-commercial fun.',
    ],
  },
  {
    heading: '5. Disclaimer of Warranties & Liability',
    paragraphs: [
      'LoveMeter is provided on an “as-is” and “as-available” basis without warranties of any kind, whether express or implied. We do not guarantee uninterrupted access or error-free operation at all times.',
      'To the fullest extent permitted by law, LoveMeter shall not be liable for any indirect, incidental, or consequential damages resulting from your use of the website or reliance on any playful score.',
    ],
  },
  {
    heading: '6. Changes to Terms',
    paragraphs: [
      'We may revise these Terms and Conditions periodically when updating features or site policies. Updated terms take effect upon posting on this page with a revised “Last Updated” date.',
    ],
  },
  {
    heading: '7. Contact Information',
    paragraphs: [
      'If you have questions about these Terms and Conditions, please email hello@lovecalculatorname.com.co.',
    ],
  },
] as const

export default function TermsPage() {
  return (
    <InfoPageShell
      tag="Legal"
      title="Terms and Conditions"
      subtitle="Clear rules and guidelines for accessing and enjoying LoveMeter’s compatibility tools."
      lastUpdated="December 12, 2026"
    >
      <LegalDocumentBody sections={TERMS_SECTIONS} />
    </InfoPageShell>
  )
}
