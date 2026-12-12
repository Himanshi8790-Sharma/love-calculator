import { CheckCircle2, X } from 'lucide-react'
import { Section } from '@/components/ui/Section'
import { calculateFlamesResult } from '@/lib/flames'

type LetterChip = {
  char: string
  cancelled: boolean
}

function traceLetterCancellation(nameA: string, nameB: string): {
  chipsA: LetterChip[]
  chipsB: LetterChip[]
} {
  const lettersA = nameA.toUpperCase().replace(/[^A-Z]/g, '').split('')
  const lettersB = nameB.toUpperCase().replace(/[^A-Z]/g, '').split('')
  const usedB = new Array<boolean>(lettersB.length).fill(false)

  const chipsA = lettersA.map((ch) => {
    const matchIndex = lettersB.findIndex((other, idx) => !usedB[idx] && other === ch)
    if (matchIndex !== -1) {
      usedB[matchIndex] = true
      return { char: ch, cancelled: true }
    }
    return { char: ch, cancelled: false }
  })

  const chipsB = lettersB.map((ch, idx) => ({
    char: ch,
    cancelled: usedB[idx],
  }))

  return { chipsA, chipsB }
}

/** Fold 5 visual letter-cancellation and elimination example walkthrough. */
export function FlamesExampleSection({
  firstName,
  secondName,
  isLive,
}: {
  firstName: string
  secondName: string
  isLive: boolean
}) {
  const safeFirst = firstName.trim() || 'Alex'
  const safeSecond = secondName.trim() || 'Jamie'
  const details = calculateFlamesResult(safeFirst, safeSecond)
  const { chipsA, chipsB } = traceLetterCancellation(safeFirst, safeSecond)

  return (
    <div className="bg-surface-soft">
      <Section
        id="flames-example"
        tag={isLive ? 'Live Calculation Trace' : 'FLAMES Love Calculator Example'}
        title={
          isLive
            ? `How "${safeFirst} + ${safeSecond}" Calculated`
            : 'FLAMES Love Calculator Example: Alex and Jamie'
        }
        subtitle={
          isLive
            ? 'See the exact letter cancellations and elimination steps behind your result.'
            : `See how our love calculator cancels the shared letters in ${safeFirst} and ${safeSecond}, leaves ${details.remainingCount} letters and reveals ${details.outcome.title}.`
        }
      >
        <div className="grid gap-6 lg:grid-cols-2 lg:items-stretch">
          <article className="flex flex-col justify-between rounded-[24px] border border-border-soft bg-surface-card p-6 shadow-card sm:p-8">
            <div>
              <h3 className="text-lg font-bold text-ink sm:text-xl">
                Step 1: Cancel Matching Letters
              </h3>
              <p className="mt-1.5 text-sm text-ink-muted">
                Crossed-out letters appear in both names. The highlighted letters are the ones left to count.
              </p>

              <div className="mt-5 space-y-4">
                <div className="rounded-2xl border border-border-soft bg-surface-page p-4">
                  <p className="text-xs font-bold uppercase tracking-wide text-ink-muted">
                    {safeFirst}
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {chipsA.map((chip, index) => (
                      <span
                        key={`${chip.char}-${index}`}
                        className={`inline-flex h-9 w-9 items-center justify-center rounded-xl text-sm font-bold ${
                          chip.cancelled
                            ? 'border border-border-soft bg-white text-ink-muted/60 line-through'
                            : 'bg-brand text-white'
                        }`}
                      >
                        {chip.char}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-border-soft bg-surface-page p-4">
                  <p className="text-xs font-bold uppercase tracking-wide text-ink-muted">
                    {safeSecond}
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {chipsB.map((chip, index) => (
                      <span
                        key={`${chip.char}-${index}`}
                        className={`inline-flex h-9 w-9 items-center justify-center rounded-xl text-sm font-bold ${
                          chip.cancelled
                            ? 'border border-border-soft bg-white text-ink-muted/60 line-through'
                            : 'bg-brand text-white'
                        }`}
                      >
                        {chip.char}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <p className="mt-5 text-sm font-semibold text-ink">
              Paired &amp; Canceled:{' '}
              <span className="text-brand">{details.cancelledCount} letters</span> · Leftover
              Count: <span className="text-brand">{details.remainingCount} letters</span>
            </p>
          </article>

          <article className="flex flex-col justify-between rounded-[24px] border border-border-soft bg-surface-card p-6 shadow-card sm:p-8">
            <div>
              <h3 className="text-lg font-bold text-ink sm:text-xl">
                Step 2: Eliminate Around FLAMES
              </h3>
              <p className="mt-1.5 text-sm text-ink-muted">
                Counting in steps of {details.remainingCount > 0 ? details.remainingCount : 6} crosses
                out one letter at a time until a single FLAMES result remains.
              </p>

              <div className="mt-5 grid grid-cols-3 gap-2.5 sm:grid-cols-6">
                {(['F', 'L', 'A', 'M', 'E', 'S'] as const).map((letter) => {
                  const isWinner = letter === details.outcome.letter
                  const elimStep = details.eliminationOrder.indexOf(letter) + 1
                  return (
                    <div
                      key={letter}
                      className={`flex flex-col items-center rounded-2xl border px-2 py-3 text-center ${
                        isWinner
                          ? 'border-brand bg-surface-tint ring-2 ring-brand/15'
                          : 'border-border-soft bg-surface-page opacity-75'
                      }`}
                    >
                      <span
                        className={`text-xl font-extrabold ${
                          isWinner ? 'text-brand' : 'text-ink-muted line-through'
                        }`}
                      >
                        {letter}
                      </span>
                      <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-ink-muted">
                        {isWinner ? (
                          <>
                            <CheckCircle2 className="size-3 text-brand" aria-hidden="true" />
                            <span className="text-brand">Winner</span>
                          </>
                        ) : (
                          <>
                            <X className="size-3" aria-hidden="true" />
                            <span>#{elimStep}</span>
                          </>
                        )}
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>

            <div className="mt-6 rounded-2xl border border-border-soft bg-surface-tint p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-brand">Final Outcome</p>
              <p className="mt-1 text-lg font-bold text-ink">
                {details.outcome.letter}: {details.outcome.title} ({details.outcome.badge})
              </p>
            </div>
          </article>
        </div>
      </Section>
    </div>
  )
}
