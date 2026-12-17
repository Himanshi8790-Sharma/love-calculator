import { AboutSection } from '@/components/sections/AboutSection'
import { AlgorithmJournalSection } from '@/components/sections/AlgorithmJournalSection'
import { BlogGuidesSliderSection } from '@/components/sections/BlogGuidesSliderSection'
import { CtaBannerSection } from '@/components/sections/CtaBannerSection'
import { FaqSection } from '@/components/sections/FaqSection'
import { HomeHeroCalculatorClient } from '@/components/sections/HomeHeroCalculatorClient'
import { HowItWorksSection } from '@/components/sections/HowItWorksSection'
import { RelatedCalculatorsSection } from '@/components/sections/RelatedCalculatorsSection'
import { ScoreMeaningsSection } from '@/components/sections/ScoreMeaningsSection'
import { TestimonialsSection } from '@/components/sections/TestimonialsSection'
import { WhyUseSection } from '@/components/sections/WhyUseSection'
import type { CmsBlogPost } from '@/lib/cms'

export function LoveCalculatorPage({
  blogPosts,
  faqItems,
  testimonials,
}: {
  blogPosts?: readonly CmsBlogPost[]
  faqItems?: ReadonlyArray<{ question: string; answer: string }>
  testimonials?: ReadonlyArray<{ quote: string; name: string; tag: string }>
}) {
  return (
    <>
      <HomeHeroCalculatorClient />
      <ScoreMeaningsSection />
      <HowItWorksSection />
      <WhyUseSection />
      <AlgorithmJournalSection />
      <BlogGuidesSliderSection posts={blogPosts} />
      <RelatedCalculatorsSection />
      <AboutSection />
      <FaqSection items={faqItems} />
      <TestimonialsSection items={testimonials} />
      <CtaBannerSection />
    </>
  )
}
