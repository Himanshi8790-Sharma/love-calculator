import type { Metadata } from 'next'
import {
  InfoPageShell,
  LegalDocumentBody,
  type LegalSectionItem,
} from '@/components/ui/InfoPageShell'

export const metadata: Metadata = {
  title: 'Disclaimer | LoveMeter',
  description:
    'Read LoveMeter’s Disclaimer confirming that all compatibility scores, Zodiac matches, and FLAMES outcomes are strictly for entertainment.',
}

const DISCLAIMER_SECTIONS: readonly LegalSectionItem[] = [
  {
    heading: '1. For Entertainment Purposes Only',
    paragraphs: [
      'Every result displayed on LoveMeter—including Love Calculator percentages, Crush, Dating, Marriage, and Friends scores, Zodiac Compatibility breakdowns, FLAMES outcomes, spirit animals, and relationship timelines—is created purely for entertainment and casual fun.',
    ],
  },
  {
    heading: '2. No Scientific or Professional Basis',
    paragraphs: [
      'LoveMeter calculates compatibility using repeatable text normalization, deterministic hashing, letter-elimination rules (FLAMES), and general zodiac element pairings.',
    ],
    bullets: [
      'Scores cannot read real human feelings, intentions, or emotional depth.',
      'Results do not replace psychological, relationship, marital, medical, or legal advice.',
      'Outcomes should never be used to make real-life relationship or personal decisions.',
    ],
  },
  {
    heading: '3. Consistency Without Prediction',
    paragraphs: [
      'Our name formula is designed so that entering the same two names in a given mode always returns the same percentage (even if the names are swapped). Repeatability is built for consistency and enjoyment—not as an indicator of future events.',
    ],
  },
  {
    heading: '4. External Links & User Responsibility',
    paragraphs: [
      'LoveMeter may include options to share results to third-party platforms such as WhatsApp or Facebook. We do not control or endorse the content, availability, or policies of external websites.',
    ],
  },
  {
    heading: '5. Questions About This Disclaimer',
    paragraphs: [
      'If you have any questions or feedback regarding this Disclaimer, please contact us at hello@lovecalculatorname.com.co.',
    ],
  },
] as const

export default function DisclaimerPage() {
  return (
    <InfoPageShell
      tag="Legal"
      title="Disclaimer"
      subtitle="Important notice regarding the playful nature of LoveMeter’s compatibility scores and predictions."
      lastUpdated="December 12, 2026"
    >
      <LegalDocumentBody sections={DISCLAIMER_SECTIONS} />
    </InfoPageShell>
  )
}
