'use client'

import {
  ArrowLeft,
  Flame,
  Hash,
  Heart,
  HeartHandshake,
  Smile,
  Sparkles,
  Users,
} from 'lucide-react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { type FormEvent, useEffect, useState } from 'react'
import { Section } from '@/components/ui/Section'
import { CONTAINER_CLASS, PRIMARY_BUTTON_CLASS } from '@/data/content'
import {
  FLAMES_OUTCOMES,
  type FlamesLetter,
  calculateFlamesResult,
} from '@/lib/flames'

const FLAMES_ICONS: Record<FlamesLetter, typeof Heart> = {
  F: Users,
  L: Heart,
  A: Sparkles,
  M: HeartHandshake,
  E: Flame,
  S: Smile,
}

const FLAMES_ORDER: FlamesLetter[] = ['F', 'L', 'A', 'M', 'E', 'S']

export function FlamesPageFallback() {
  return <FlamesPageView initialFirst="" initialSecond="" />
}

function FlamesPageView({
  initialFirst,
  initialSecond,
}: {
  initialFirst: string
  initialSecond: string
}) {
  const router = useRouter()
  const [firstName, setFirstName] = useState(initialFirst)
  const [secondName, setSecondName] = useState(initialSecond)
  const [activePair, setActivePair] = useState<{
    first: string
    second: string
  } | null>(
    initialFirst.trim() && initialSecond.trim()
      ? { first: initialFirst, second: initialSecond }
      : null,
  )

  useEffect(() => {
    setFirstName(initialFirst)
    setSecondName(initialSecond)
    if (initialFirst.trim() && initialSecond.trim()) {
      setActivePair({ first: initialFirst, second: initialSecond })
    }
  }, [initialFirst, initialSecond])

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!firstName.trim() || !secondName.trim()) return
    setActivePair({ first: firstName, second: secondName })
    router.replace(
      `/flames-calculator?${new URLSearchParams({ first: firstName, second: secondName }).toString()}`,
      { scroll: false },
    )
  }

  const result = activePair
    ? calculateFlamesResult(activePair.first, activePair.second)
    : null

  return (
    <>
      <section className="overflow-hidden border-b border-border-hero bg-[radial-gradient(ellipse_at_85%_20%,#f9dce7,transparent_58%),linear-gradient(125deg,#fff8f7,#fff0f4)]">
        <div className={`${CONTAINER_CLASS} py-12 sm:py-16 lg:py-20`}>
          <div className="mx-auto max-w-4xl min-w-0">
            <div className="text-center">
              <span className="inline-flex max-w-full items-center gap-2 rounded-full border border-border-badge bg-white/75 px-4 py-2 text-xs font-bold tracking-wide text-brand uppercase sm:text-sm">
                <Flame className="size-4 shrink-0" />
                <span>Classic FLAMES Game</span>
              </span>
              <h1 className="mt-4 break-words text-3xl font-bold leading-tight tracking-tight text-ink sm:text-5xl">
                {result ? (
                  <>
                    <span className="whitespace-pre-wrap [overflow-wrap:anywhere]">
                      {result.firstName}
                    </span>{' '}
                    <span className="inline-flex align-middle text-brand" aria-hidden="true">
                      <Flame className="size-7 sm:size-9" />
                    </span>{' '}
                    <span className="whitespace-pre-wrap [overflow-wrap:anywhere]">
                      {result.secondName}
                    </span>
                  </>
                ) : (
                  <>
                    FLAMES{' '}
                    <em className="font-semibold italic text-brand-accent">Calculator</em>
                  </>
                )}
              </h1>
              <p className="mx-auto mt-3 max-w-xl text-base leading-7 text-ink-muted">
                Friends, Lovers, Affection, Marriage, Enemies, or Siblings—see which letter wins
                when matching letters cancel out.
              </p>
            </div>

            <div className="mt-8 grid gap-6 lg:grid-cols-2">
              {/* Name Inputs Card */}
              <div className="min-w-0 rounded-[24px] border border-white bg-surface-card p-6 shadow-calculator sm:rounded-[30px] sm:p-8">
                <h2 className="text-xl font-bold text-ink sm:text-2xl">Enter Both Names</h2>
                <p className="mt-1 text-sm text-ink-muted">
                  Type two names to run the classic FLAMES elimination.
                </p>

                <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                  <label className="block min-w-0 text-sm font-semibold text-ink">
                    Your Name
                    <input
                      required
                      pattern=".*\S.*"
                      maxLength={60}
                      autoComplete="off"
                      value={firstName}
                      onChange={(event) => setFirstName(event.target.value)}
                      placeholder="e.g. Alex"
                      className="mt-1.5 block w-full min-w-0 rounded-xl border border-border-input bg-surface-input px-4 py-3.5 text-base font-normal text-ink placeholder:text-ink-placeholder transition focus:border-brand focus:bg-white focus:outline-none"
                    />
                  </label>

                  <label className="block min-w-0 text-sm font-semibold text-ink">
                    Partner Name
                    <input
                      required
                      pattern=".*\S.*"
                      maxLength={60}
                      autoComplete="off"
                      value={secondName}
                      onChange={(event) => setSecondName(event.target.value)}
                      placeholder="e.g. Jamie"
                      className="mt-1.5 block w-full min-w-0 rounded-xl border border-border-input bg-surface-input px-4 py-3.5 text-base font-normal text-ink placeholder:text-ink-placeholder transition focus:border-brand focus:bg-white focus:outline-none"
                    />
                  </label>

                  <button
                    type="submit"
                    className={`${PRIMARY_BUTTON_CLASS} w-full rounded-xl px-4 py-3.5 text-center text-sm sm:px-6 sm:text-base`}
                  >
                    <Flame className="size-5 shrink-0" />
                    <span>Calculate FLAMES Result</span>
                  </button>
                </form>

                <div className="mt-5 text-center">
                  <Link
                    href="/"
                    className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-brand transition hover:underline"
                  >
                    <ArrowLeft className="size-4 shrink-0" />
                    <span>Back to Love Calculator</span>
                  </Link>
                </div>
              </div>

              {/* FLAMES Result Card */}
              <div className="flex min-w-0 flex-col justify-center rounded-[24px] border border-white bg-surface-card p-6 shadow-calculator sm:rounded-[30px] sm:p-8">
                {result ? (
                  <div className="space-y-4 text-center">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-tint px-4 py-1 text-xs font-bold tracking-wider text-brand uppercase">
                      <Sparkles className="size-3.5" /> {result.outcome.badge}
                    </span>

                    <div className="rounded-2xl border border-border-soft bg-surface-tint p-5">
                      <p className="text-5xl font-bold text-brand sm:text-6xl">
                        {result.outcome.letter}
                      </p>
                      <p className="mt-1 text-2xl font-bold text-ink">
                        {result.outcome.title}
                      </p>
                      <p className="mt-2 text-sm leading-6 text-ink-muted">
                        {result.outcome.summary}
                      </p>
                    </div>

                    <div className="grid gap-3 text-left sm:grid-cols-2">
                      <div className="rounded-xl border border-border-soft bg-surface-input p-3.5">
                        <p className="flex items-center gap-1.5 text-xs font-bold text-brand uppercase">
                          <Hash className="size-3.5" /> Letter Count
                        </p>
                        <p className="mt-1 text-sm font-bold text-ink">
                          {result.remainingCount} remaining ({result.cancelledCount} matched)
                        </p>
                      </div>
                      <div className="rounded-xl border border-border-soft bg-surface-input p-3.5">
                        <p className="flex items-center gap-1.5 text-xs font-bold text-brand uppercase">
                          <Sparkles className="size-3.5" /> Prediction
                        </p>
                        <p className="mt-1 text-xs leading-5 text-ink-muted">
                          {result.outcome.prediction}
                        </p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex min-h-[240px] flex-col items-center justify-center rounded-2xl border border-dashed border-border-badge bg-surface-input/60 p-6 text-center">
                    <Flame className="size-8 text-brand" />
                    <p className="mt-3 text-base font-bold text-ink">
                      Enter Both Names to Play FLAMES
                    </p>
                    <p className="mt-1 text-sm text-ink-muted">
                      Type two names on the left and click Calculate FLAMES Result.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="bg-surface-soft">
        <Section
          tag="The Six Letters"
          title="What Each FLAMES Letter Means"
          subtitle={
            result
              ? `Highlighted result for ${result.firstName} & ${result.secondName}: ${result.outcome.title}.`
              : 'Each letter represents one classic playful outcome.'
          }
        >
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {FLAMES_ORDER.map((letter) => {
              const Icon = FLAMES_ICONS[letter]
              const info = FLAMES_OUTCOMES[letter]
              const isWinner = result?.outcome.letter === letter
              return (
                <article
                  key={letter}
                  className={`min-w-0 rounded-3xl border p-5 text-center shadow-card transition ${
                    isWinner
                      ? 'border-brand bg-surface-tint ring-2 ring-brand/20'
                      : 'border-border-soft bg-surface-card'
                  }`}
                >
                  <span
                    className={`mx-auto grid size-10 place-items-center rounded-xl ${
                      isWinner ? 'bg-brand text-white' : 'bg-surface-badge text-brand'
                    }`}
                  >
                    <Icon className="size-5" />
                  </span>
                  <p className="mt-3 text-2xl font-bold text-brand">{letter}</p>
                  <p className="mt-1 text-sm font-semibold text-ink">{info.title}</p>
                </article>
              )
            })}
          </div>
        </Section>
      </div>
    </>
  )
}

export function FlamesPageClient() {
  const searchParams = useSearchParams()
  const initialFirst = searchParams.get('first') ?? ''
  const initialSecond = searchParams.get('second') ?? ''

  return <FlamesPageView initialFirst={initialFirst} initialSecond={initialSecond} />
}
