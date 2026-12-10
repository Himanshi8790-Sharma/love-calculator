import type { Metadata } from 'next'
import { InfoPageShell } from '@/components/ui/InfoPageShell'

export const metadata: Metadata = {
  title: 'Disclaimer | LoveMeter',
  description:
    'Important disclaimer explaining that LoveMeter compatibility scores are purely for fun and entertainment.',
}

const DISCLAIMER_SECTIONS = [
  {
    heading: 'Just for Fun & Entertainment',
    body: 'All Love Calculator percentages, FLAMES outcomes, Zodiac compatibility scores, personality traits, and predictions on LoveMeter are created purely for amusement.',
  },
  {
    heading: 'Not a Scientific Assessment',
    body: 'A text formula or star-sign pairing cannot measure real human feelings, compatibility, or predict the future of any friendship or romantic relationship.',
  },
  {
    heading: 'Have Fun Responsibly',
    body: 'Treat every score as a playful icebreaker to share a smile—real connections are built through communication, kindness, and shared experiences.',
  },
] as const

export default function DisclaimerPage() {
  return (
    <InfoPageShell
      tag="Important Note"
      title="Disclaimer"
      subtitle="Scores do not predict relationship outcomes or measure real-life compatibility."
    >
      <div className="space-y-6">
        {DISCLAIMER_SECTIONS.map(({ heading, body }) => (
          <section key={heading}>
            <h2 className="text-lg font-bold text-ink sm:text-xl">{heading}</h2>
            <p className="mt-2 text-sm leading-7 text-ink-muted sm:text-base">{body}</p>
          </section>
        ))}
      </div>
    </InfoPageShell>
  )
}
