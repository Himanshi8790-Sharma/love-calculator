import type { ReactNode } from 'react'
import { CONTAINER_CLASS } from '@/data/content'

type SectionProps = {
  id: string
  tag: string
  title: string
  children: ReactNode
}

export function Section({ id, tag, title, children }: SectionProps) {
  return (
    <section id={id} className={`${CONTAINER_CLASS} scroll-mt-24 py-14 sm:py-20`}>
      <p className="mb-3 text-center text-sm font-bold tracking-[.18em] text-[#861b41] uppercase">
        {tag}
      </p>
      <h2 className="mb-8 text-center font-serif text-4xl sm:text-5xl">{title}</h2>
      {children}
    </section>
  )
}
