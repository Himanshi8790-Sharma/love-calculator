import type { Metadata } from 'next'
import {
  InfoPageShell,
  LegalDocumentBody,
  type LegalSectionItem,
} from '@/components/ui/InfoPageShell'

export const metadata: Metadata = {
  title: 'Privacy Policy | LoveMeter',
  description:
    'Read LoveMeter’s Privacy Policy to learn how entered names stay in your browser session and how we protect visitor privacy.',
}

const PRIVACY_SECTIONS: readonly LegalSectionItem[] = [
  {
    heading: '1. Overview',
    paragraphs: [
      'LoveMeter respects your privacy and keeps our calculators simple, fast, and transparent. This Privacy Policy explains what happens with the information you type while using our Love Calculator, Zodiac Compatibility Calculator, FLAMES Calculator, and support pages.',
    ],
  },
  {
    heading: '2. Information Entered Into Calculators',
    paragraphs: [
      'When you enter names, genders, or zodiac signs into LoveMeter, all compatibility calculations are performed locally inside your browser session.',
    ],
    bullets: [
      'We do not save, archive, or store entered names in a user database.',
      'No account registration, password, or phone number is required to use any calculator.',
      'We do not sell or rent entered calculator inputs to third parties.',
    ],
  },
  {
    heading: '3. Shareable Result Links',
    paragraphs: [
      'If you choose to copy or share a compatibility result link, the names or zodiac signs you selected may appear in the page URL query string so the recipient’s browser can render the same score.',
      'Sharing links is completely optional and only happens when you click a share or copy button.',
    ],
  },
  {
    heading: '4. Contact Inquiries',
    paragraphs: [
      'If you contact us through our Contact page or email us directly at hello@lovecalculatorname.com.co, we use the name, email address, and message you provide solely to read and respond to your inquiry.',
      'Please avoid sending sensitive personal, financial, or confidential details in support messages.',
    ],
  },
  {
    heading: '5. Cookies & Third-Party Platforms',
    paragraphs: [
      'LoveMeter focuses on minimal browser operation without intrusive tracking profiles. If you click an external sharing link (such as WhatsApp or Facebook), you will leave LoveMeter and be governed by that platform’s privacy policy.',
    ],
  },
  {
    heading: '6. Children’s Privacy',
    paragraphs: [
      'LoveMeter is intended as a lighthearted entertainment site for general audiences and does not knowingly collect personal identifying information from children under the age of 13.',
    ],
  },
  {
    heading: '7. Policy Updates & Contact',
    paragraphs: [
      'We may update this Privacy Policy from time to time to reflect improvements to our site or clarify practices. Any changes will be posted on this page with an updated “Last Updated” date.',
      'For any privacy-related questions, reach out to us at hello@lovecalculatorname.com.co.',
    ],
  },
] as const

export default function PrivacyPolicyPage() {
  return (
    <InfoPageShell
      tag="Legal"
      title="Privacy Policy"
      subtitle="How LoveMeter handles your browser inputs, shared links, and support inquiries."
      lastUpdated="December 12, 2026"
    >
      <LegalDocumentBody sections={PRIVACY_SECTIONS} />
    </InfoPageShell>
  )
}
