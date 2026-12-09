import type { ReactNode } from 'react'
import { CONTAINER_CLASS } from '@/data/content'

type SectionProps = {
  id?: string
  tag: string
  title: string
  subtitle?: string
  children: ReactNode
}

export function Section({ id, tag, title, subtitle, children }: SectionProps) {
  return (
    <section id={id} className={`${CONTAINER_CLASS} scroll-mt-24 py-16`}>
      <p className="mb-3 text-center text-xs font-bold tracking-[.18em] text-brand uppercase sm:text-sm">
        {tag}
      </p>
      <h2
        className={`break-words text-center text-[1.75rem] font-bold leading-tight tracking-tight text-ink sm:text-4xl lg:text-5xl ${
          subtitle ? 'mb-3' : 'mb-10'
        }`}
      >
        {title}
      </h2>
      {subtitle && (
        <p className="mx-auto mb-10 max-w-2xl text-center text-base leading-7 text-ink-muted">
          {subtitle}
        </p>
      )}
      {children}
    </section>
  )
}
