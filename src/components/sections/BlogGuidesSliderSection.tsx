'use client'

import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react'
import Link from 'next/link'
import { type TouchEvent, useRef, useState } from 'react'
import { BlogCoverImage } from '@/components/blog/BlogImage'
import { BLOG_POSTS } from '@/data/blog'
import { CONTAINER_CLASS } from '@/data/content'
import type { CmsBlogPost } from '@/lib/cms'

type BlogGuidesSliderSectionProps = {
  posts?: readonly CmsBlogPost[]
}

/** Responsive blog guides carousel placed after AlgorithmJournalSection on the homepage. */
export function BlogGuidesSliderSection({
  posts = BLOG_POSTS,
}: BlogGuidesSliderSectionProps) {
  const [activeIndex, setActiveIndex] = useState(0)
  const touchStartX = useRef<number | null>(null)

  const uniquePosts: CmsBlogPost[] = []
  const seenSlugs = new Set<string>()
  for (const post of posts) {
    if (!seenSlugs.has(post.slug)) {
      seenSlugs.add(post.slug)
      uniquePosts.push(post)
    }
  }

  const total = uniquePosts.length
  if (total === 0) return null

  const maxDesktopIndex = Math.max(0, total - 3)
  const desktopIndex = Math.min(activeIndex, maxDesktopIndex)
  const showDesktopNav = total > 3
  const showMobileNav = total > 1

  function goTo(index: number) {
    setActiveIndex(((index % total) + total) % total)
  }

  function handleDesktopStep(delta: number) {
    if (maxDesktopIndex === 0) return
    const next = desktopIndex + delta
    if (next < 0) {
      setActiveIndex(maxDesktopIndex)
    } else if (next > maxDesktopIndex) {
      setActiveIndex(0)
    } else {
      setActiveIndex(next)
    }
  }

  function handleTouchStart(event: TouchEvent<HTMLDivElement>) {
    touchStartX.current = event.touches[0]?.clientX ?? null
  }

  function handleTouchEnd(event: TouchEvent<HTMLDivElement>) {
    if (touchStartX.current === null || total <= 1) return
    const endX = event.changedTouches[0]?.clientX ?? touchStartX.current
    const delta = touchStartX.current - endX
    touchStartX.current = null

    if (Math.abs(delta) > 40) {
      goTo(delta > 0 ? activeIndex + 1 : activeIndex - 1)
    }
  }

  const featuredCenterIndex =
    total === 1 ? 0 : total === 2 ? activeIndex % 2 : desktopIndex + 1

  return (
    <section id="blog-guides" className="scroll-mt-24 py-16">
      <div className={CONTAINER_CLASS}>
        <p className="mb-3 text-center text-xs font-bold tracking-[.18em] text-brand uppercase sm:text-sm">
          LOVE &amp; COMPATIBILITY GUIDES
        </p>
        <h2 className="mb-3 break-words text-center text-[1.75rem] font-bold leading-tight tracking-tight text-ink sm:text-4xl lg:text-5xl">
          Explore Our Blog &amp; Match Guides
        </h2>
        <p className="mx-auto mb-10 max-w-2xl text-center text-base leading-7 text-ink-muted">
          Read the latest articles from our blog on name-score math, FLAMES rules, zodiac elements,
          and playful date ideas.
        </p>
      </div>

      <div
        className="relative mx-auto max-w-[1380px] px-4 sm:px-6"
        role="region"
        aria-roledescription="carousel"
        aria-label="Blog guides slider"
      >
        {/* Soft blush horizontal background ribbon matching reference layout */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-4 top-1/2 -z-10 h-56 -translate-y-1/2 rounded-3xl bg-surface-soft/85 sm:inset-x-6 sm:h-64"
        />

        <div className="flex items-center gap-2 sm:gap-3">
          {/* Desktop Left Arrow (only when >3 posts exist) */}
          {showDesktopNav && (
            <button
              type="button"
              onClick={() => handleDesktopStep(-1)}
              aria-label="Previous blog guide"
              className="hidden size-11 shrink-0 place-items-center rounded-full border border-border-soft bg-surface-card text-ink shadow-sm transition hover:border-brand hover:text-brand lg:grid"
            >
              <ChevronLeft className="size-5" aria-hidden="true" />
            </button>
          )}

          {/* Carousel Track Viewport */}
          <div
            className="min-w-0 flex-1 overflow-hidden py-5"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            <div className={total === 1 ? 'mx-auto max-w-md' : total === 2 ? 'mx-auto max-w-4xl -mx-2.5 sm:mx-auto' : '-mx-2.5'}>
              <div
                className={`flex transition-transform duration-500 ease-out [--slide-step:100%] sm:[--slide-step:50%] lg:[--slide-step:calc(100%/3)] ${
                  total === 1
                    ? 'justify-center'
                    : total === 2
                      ? 'sm:[transform:none!important]'
                      : total === 3
                        ? 'lg:[transform:none!important]'
                        : ''
                }`}
                style={{
                  transform:
                    total === 1
                      ? undefined
                      : `translateX(calc(-${activeIndex} * var(--slide-step)))`,
                }}
              >
                {uniquePosts.map((post, index) => {
                  const isCenterHighlight = index === featuredCenterIndex
                  const cardWidthClass =
                    total === 1
                      ? 'w-full px-2.5'
                      : total === 2
                        ? 'w-full shrink-0 px-2.5 sm:w-1/2'
                        : 'w-full shrink-0 px-2.5 sm:w-1/2 lg:w-1/3'

                  return (
                    <div key={post.slug} className={cardWidthClass}>
                      <article
                        className={`group flex h-full min-w-0 flex-col justify-between rounded-[24px] bg-surface-card p-5 transition duration-300 sm:p-6 ${
                          isCenterHighlight
                            ? 'border-2 border-brand shadow-calculator'
                            : 'border border-border-soft shadow-card hover:-translate-y-0.5 hover:border-brand/40'
                        }`}
                      >
                        <div>
                          <Link
                            href={`/blog/category/${post.slug}/`}
                            className="relative block aspect-[16/9] w-full overflow-hidden rounded-2xl border border-border-soft bg-surface-tint"
                          >
                            <BlogCoverImage
                              src={post.image.src}
                              alt={post.image.alt}
                              loading={index < 3 ? 'eager' : undefined}
                              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                              className="object-contain transition duration-300 group-hover:scale-[1.02]"
                            />
                          </Link>

                          <h3 className="mt-5 text-lg font-bold leading-snug text-brand sm:text-xl">
                            <Link
                              href={`/blog/category/${post.slug}/`}
                              className="transition hover:text-brand-hover"
                            >
                              {post.title}
                            </Link>
                          </h3>

                          <p className="mt-2.5 line-clamp-3 text-sm leading-6 text-ink-muted">
                            {post.excerpt}
                          </p>
                        </div>

                        <div className="mt-5 flex items-center justify-between gap-2 border-t border-border-soft pt-4 text-xs sm:text-sm">
                          <span className="rounded-full bg-surface-pill px-3 py-1 text-xs font-semibold text-brand">
                            {post.category}
                          </span>
                          <Link
                            href={`/blog/category/${post.slug}/`}
                            className="inline-flex shrink-0 items-center gap-1 font-semibold text-brand transition hover:text-brand-hover"
                          >
                            <span>Read Guide</span>
                            <ArrowRight className="size-3.5" aria-hidden="true" />
                          </Link>
                        </div>
                      </article>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Desktop Right Arrow (only when >3 posts exist) */}
          {showDesktopNav && (
            <button
              type="button"
              onClick={() => handleDesktopStep(1)}
              aria-label="Next blog guide"
              className="hidden size-11 shrink-0 place-items-center rounded-full border border-border-soft bg-surface-card text-ink shadow-sm transition hover:border-brand hover:text-brand lg:grid"
            >
              <ChevronRight className="size-5" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Mobile Arrows + Pagination Dots + All Guides Link */}
        <div className="mt-4 flex flex-col items-center gap-4">
          {showMobileNav && (
            <div className={`flex items-center justify-center gap-2 sm:gap-3 ${total <= 3 ? 'lg:hidden' : ''}`}>
              <button
                type="button"
                onClick={() => goTo(activeIndex - 1)}
                aria-label="Previous blog guide"
                className="grid size-10 shrink-0 place-items-center rounded-full border border-border-soft bg-surface-card text-ink shadow-sm transition hover:border-brand hover:text-brand lg:hidden"
              >
                <ChevronLeft className="size-4" aria-hidden="true" />
              </button>

              <div className="flex items-center gap-1.5" role="tablist" aria-label="Choose blog guide">
                {uniquePosts.map((post, index) => {
                  const isActive = index === activeIndex
                  return (
                    <button
                      key={post.slug}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-label={`Show guide ${index + 1} of ${total}`}
                      onClick={() => goTo(index)}
                      className="grid size-7 place-items-center"
                    >
                      <span
                        className={`block h-2 rounded-full transition-all duration-300 ${
                          isActive ? 'w-6 bg-brand' : 'w-2 bg-border-badge hover:bg-brand/50'
                        }`}
                      />
                    </button>
                  )
                })}
              </div>

              <button
                type="button"
                onClick={() => goTo(activeIndex + 1)}
                aria-label="Next blog guide"
                className="grid size-10 shrink-0 place-items-center rounded-full border border-border-soft bg-surface-card text-ink shadow-sm transition hover:border-brand hover:text-brand lg:hidden"
              >
                <ChevronRight className="size-4" aria-hidden="true" />
              </button>
            </div>
          )}

          <Link
            href="/blog/"
            className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-border-soft bg-surface-card px-5 text-xs font-semibold text-brand shadow-xs transition hover:border-brand/40 hover:bg-surface-tint sm:text-sm"
          >
            <span>Explore All Blog Guides</span>
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  )
}
