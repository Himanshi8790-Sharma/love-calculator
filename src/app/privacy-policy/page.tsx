import type { Metadata } from 'next'
import { InfoPageShell } from '@/components/ui/InfoPageShell'

export const metadata: Metadata = {
  title: 'Privacy Policy | LoveMeter',
  description:
    'Learn how LoveMeter protects your privacy—names are processed locally and never stored or submitted.',
}

const PRIVACY_SECTIONS = [
  {
    heading: '1. Local Name Processing',
    body: 'All names and selections entered into LoveMeter are processed locally inside your browser session to generate your playful compatibility score. We do not store, archive, or sell entered names.',
  },
  {
    heading: '2. No Account Required',
    body: 'You can use the Love Calculator, Zodiac Compatibility, and FLAMES tools completely free without creating an account, logging in, or sharing personal contact details.',
  },
  {
    heading: '3. Shareable Result Links',
    body: 'If you choose to copy or share a result link, the names you entered are included in that URL query string solely so the Result Page can display your shared result.',
  },
  {
    heading: '4. Contact Regarding Privacy',
    body: 'If you have questions about privacy on LoveMeter, please email hello@lovecalculatorname.com.co.',
  },
] as const

export default function PrivacyPolicyPage() {
  return (
    <InfoPageShell
      tag="Your Privacy"
      title="Privacy Policy"
      subtitle="LoveMeter is private by design—your names stay in your browser session."
    >
      <div className="space-y-6">
        {PRIVACY_SECTIONS.map(({ heading, body }) => (
          <section key={heading}>
            <h2 className="text-lg font-bold text-ink sm:text-xl">{heading}</h2>
            <p className="mt-2 text-sm leading-7 text-ink-muted sm:text-base">{body}</p>
          </section>
        ))}
      </div>
    </InfoPageShell>
  )
}
