'use client'

import { useRef, useState } from 'react'
import { HeartIcon } from '@/components/icons/HeartIcon'
import { Section } from '@/components/ui/Section'
import { TESTIMONIALS } from '@/data/content'

type TestimonialItem = {
  readonly quote: string
  readonly name: string
  readonly tag: string
}

type TestimonialsSectionProps = {
  items?: readonly TestimonialItem[]
  tag?: string
  title?: string
  subtitle?: string
}

export function TestimonialsSection({
  items = TESTIMONIALS,
  tag = 'TESTIMONIALS',
  title = 'What People Say About Our Love Calculator?',
  subtitle = 'See how couples, friends and crushes enjoy checking their love percentage with us.',
}: TestimonialsSectionProps) {
  const [activeIndex, setActiveIndex] = useState(0)
  const touchStartX = useRef<number | null>(null)
  const total = items.length
  const trackItems = [
    ...items.map((item, index) => ({ ...item, originalIndex: index, clone: false })),
    ...items.slice(0, 2).map((item, index) => ({
      ...item,
      originalIndex: index,
      clone: true,
    })),
  ]

  function goTo(index: number) {
    setActiveIndex(((index % total) + total) % total)
  }

  function handleTouchStart(event: React.TouchEvent<HTMLDivElement>) {
    touchStartX.current = event.touches[0]?.clientX ?? null
  }

  function handleTouchEnd(event: React.TouchEvent<HTMLDivElement>) {
    if (touchStartX.current === null) return
    const endX = event.changedTouches[0]?.clientX ?? touchStartX.current
    const delta = touchStartX.current - endX
    touchStartX.current = null

    if (Math.abs(delta) > 40) {
      goTo(delta > 0 ? activeIndex + 1 : activeIndex - 1)
    }
  }

  return (
    <Section id="testimonials" tag={tag} title={title} subtitle={subtitle}>
      <div
        className="min-w-0"
        role="region"
        aria-roledescription="carousel"
        aria-label="User testimonials"
      >
        <div
          className="-my-4 overflow-hidden py-4"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <div className="-mx-2.5">
            <div
              className="flex transition-transform duration-500 ease-out [--slide-step:100%] sm:[--slide-step:50%] lg:[--slide-step:calc(100%/3)]"
              style={{ transform: `translateX(calc(-${activeIndex} * var(--slide-step)))` }}
            >
              {trackItems.map(({ quote, name, tag, clone }, trackIndex) => (
                <div
                  key={`${name}-${trackIndex}`}
                  className="w-full shrink-0 px-2.5 sm:w-1/2 lg:w-1/3"
                  aria-hidden={clone ? true : undefined}
                >
                  <article className="flex h-full flex-col justify-between rounded-3xl border border-border-soft bg-surface-card p-6 shadow-card sm:p-7">
                    <div>
                      <div
                        className="flex items-center gap-1 text-brand"
                        aria-label="5 out of 5 hearts"
                      >
                        {Array.from({ length: 5 }).map((_, starIndex) => (
                          <HeartIcon
                            key={starIndex}
                            className="size-4"
                            fill="currentColor"
                          />
                        ))}
                      </div>
                      <p className="mt-4 text-sm leading-7 text-ink-muted sm:text-base">
                        “{quote}”
                      </p>
                    </div>
                    <div className="mt-6 border-t border-border-soft pt-4">
                      <p className="font-bold text-ink">{name}</p>
                      <p className="text-xs font-semibold text-brand">{tag}</p>
                    </div>
                  </article>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-8 flex items-center justify-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => goTo(activeIndex - 1)}
            aria-label="Previous testimonial"
            className="grid size-10 shrink-0 place-items-center rounded-full border border-border-soft bg-surface-card text-base font-semibold text-ink shadow-sm transition hover:border-brand hover:text-brand"
          >
            ←
          </button>

          <div className="flex items-center gap-1" role="tablist" aria-label="Choose testimonial">
            {items.map(({ name }, index) => {
              const isActive = index === activeIndex
              return (
                <button
                  key={name}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`Show testimonial ${index + 1} of ${total}`}
                  onClick={() => goTo(index)}
                  className="flex min-h-9 min-w-6 items-center justify-center px-1"
                >
                  <span
                    className={`block h-2.5 rounded-full transition-all duration-300 ${
                      isActive
                        ? 'w-7 bg-brand'
                        : 'w-2.5 bg-border-badge hover:bg-brand-flourish'
                    }`}
                  />
                </button>
              )
            })}
          </div>

          <button
            type="button"
            onClick={() => goTo(activeIndex + 1)}
            aria-label="Next testimonial"
            className="grid size-10 shrink-0 place-items-center rounded-full border border-border-soft bg-surface-card text-base font-semibold text-ink shadow-sm transition hover:border-brand hover:text-brand"
          >
            →
          </button>
        </div>
      </div>
    </Section>
  )
}
