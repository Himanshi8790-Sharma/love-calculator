import type { Metadata } from 'next'
import { ContactHeroSection } from '@/components/contact/ContactHeroSection'
import { ContactSplitSection } from '@/components/contact/ContactSplitSection'
import { CtaBannerSection } from '@/components/sections/CtaBannerSection'

export const metadata: Metadata = {
  title: 'Contact Us | LoveMeter',
  description:
    'Get in touch with the LoveMeter team with questions, feedback, bug reports, or calculator suggestions.',
}

export default function ContactPage() {
  return (
    <>
      <ContactHeroSection />
      <ContactSplitSection />
      <CtaBannerSection />
    </>
  )
}
