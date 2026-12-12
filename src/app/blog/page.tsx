import type { Metadata } from 'next'
import { BlogExplorerClient } from '@/components/blog/BlogExplorerClient'
import { CtaBannerSection } from '@/components/sections/CtaBannerSection'

export const metadata: Metadata = {
  title: 'Learning Center & Blog | LoveMeter',
  description:
    'Explore playful guides on how name love scores work, classic FLAMES rules, zodiac elements, and lighthearted relationship tips.',
}

export default function BlogPage() {
  return (
    <>
      <BlogExplorerClient />
      <CtaBannerSection />
    </>
  )
}
