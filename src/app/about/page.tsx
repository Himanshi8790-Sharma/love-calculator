import type { Metadata } from 'next'
import { AboutSection } from '@/components/sections/AboutSection'
import { CtaBannerSection } from '@/components/sections/CtaBannerSection'
import { FaqSection } from '@/components/sections/FaqSection'
import { TestimonialsSection } from '@/components/sections/TestimonialsSection'
import { WhyUseSection } from '@/components/sections/WhyUseSection'

export const metadata: Metadata = {
  title: 'About Us | LoveMeter',
  description:
    'Discover LoveMeter — an instant, free, and private-by-design name compatibility calculator built just for fun.',
}

export default function AboutPage() {
  return (
    <>
      <AboutSection />
      <WhyUseSection />
      <TestimonialsSection />
      <FaqSection />
      <CtaBannerSection />
    </>
  )
}
