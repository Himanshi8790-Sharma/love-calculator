import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { CONTAINER_CLASS } from '@/data/content'

type InfoPageShellProps = {
  tag: string
  title: string
  subtitle: string
  children: ReactNode
}

export function InfoPageShell({ tag, title, subtitle, children }: InfoPageShellProps) {
  return (
    <section className="overflow-hidden border-b border-border-hero bg-[radial-gradient(ellipse_at_85%_20%,#f9dce7,transparent_58%),linear-gradient(125deg,#fff8f7,#fff0f4)]">
      <div className={`${CONTAINER_CLASS} py-12 sm:py-16 lg:py-20`}>
        <div className="mx-auto max-w-3xl min-w-0">
          <div className="text-center">
            <p className="text-xs font-bold tracking-[.18em] text-brand uppercase sm:text-sm">
              {tag}
            </p>
            <h1 className="mt-3 break-words text-3xl font-bold tracking-tight text-ink sm:text-4xl lg:text-5xl">
              {title}
            </h1>
            <p className="mx-auto mt-3 max-w-2xl text-base leading-7 text-ink-muted">
              {subtitle}
            </p>
          </div>

          <div className="mt-8 rounded-[24px] border border-white bg-surface-card p-6 shadow-calculator sm:rounded-[30px] sm:p-9">
            {children}

            <div className="mt-8 border-t border-border-soft pt-6 text-center">
              <Link
                href="/"
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border-badge bg-surface-tint px-5 text-sm font-semibold text-brand transition hover:bg-surface-soft"
              >
                <ArrowLeft className="size-4 shrink-0" />
                <span>Back to Love Calculator</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
