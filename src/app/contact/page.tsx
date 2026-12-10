import type { Metadata } from 'next'
import { ContactFormCard } from '@/components/ContactFormCard'
import { InfoPageShell } from '@/components/ui/InfoPageShell'

export const metadata: Metadata = {
  title: 'Contact Us | LoveMeter',
  description:
    'Get in touch with the LoveMeter team with questions, feedback, or suggestions.',
}

export default function ContactPage() {
  return (
    <InfoPageShell
      tag="Get in Touch"
      title="Contact Us"
      subtitle="Have a question, feedback, or suggestion about LoveMeter? Send us a note anytime."
    >
      <ContactFormCard />
    </InfoPageShell>
  )
}
