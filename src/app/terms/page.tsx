import type { Metadata } from 'next'
import { InfoPageShell } from '@/components/ui/InfoPageShell'

export const metadata: Metadata = {
  title: 'Terms of Use | LoveMeter',
  description:
    'Review the Terms of Use for LoveMeter’s free compatibility calculators.',
}

const TERMS_SECTIONS = [
  {
    heading: '1. Entertainment Purpose',
    body: 'LoveMeter is provided free of charge for personal, lighthearted entertainment. Scores, traits, and predictions are generated playfully by deterministic name and sign formulas.',
  },
  {
    heading: '2. No Advice or Guarantees',
    body: 'Results displayed on LoveMeter do not constitute relationship, emotional, psychological, or life advice and should not be relied upon for real-world decisions.',
  },
  {
    heading: '3. Acceptable Use',
    body: 'You agree to use this website respectfully and refrain from automated scraping, disruption, or misuse of the service.',
  },
  {
    heading: '4. Updates to Terms',
    body: 'We may update these terms occasionally to keep them clear and accurate as new calculators are added.',
  },
] as const

export default function TermsPage() {
  return (
    <InfoPageShell
      tag="Usage Guidelines"
      title="Terms of Use"
      subtitle="Simple terms for enjoying LoveMeter’s free name and compatibility games."
    >
      <div className="space-y-6">
        {TERMS_SECTIONS.map(({ heading, body }) => (
          <section key={heading}>
            <h2 className="text-lg font-bold text-ink sm:text-xl">{heading}</h2>
            <p className="mt-2 text-sm leading-7 text-ink-muted sm:text-base">{body}</p>
          </section>
        ))}
      </div>
    </InfoPageShell>
  )
}
