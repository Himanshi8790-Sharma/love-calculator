import { Section } from '@/components/ui/Section'

const SCORE_BANDS = [
  {
    range: '0–39%',
    title: 'A Little Mystery',
    description: 'A playful result full of surprises.',
    cardClass: 'border-[#eed1db] bg-[#fff5f8]',
    rangeClass: 'text-[#861b41]',
  },
  {
    range: '40–69%',
    title: 'A Growing Spark',
    description: 'A little spark of connection.',
    cardClass: 'border-[#f3dec0] bg-[#fff9f1]',
    rangeClass: 'text-[#9e5314]',
  },
  {
    range: '70–89%',
    title: 'Quite the Connection',
    description: 'A high-scoring name match.',
    cardClass: 'border-[#ead4ea] bg-[#fcf4fc]',
    rangeClass: 'text-[#7b2575]',
  },
  {
    range: '90–100%',
    title: 'Made of Magic',
    description: 'A playful match worth celebrating.',
    cardClass: 'border-[#cbe9da] bg-[#f3fbf7]',
    rangeClass: 'text-[#1c6b49]',
  },
] as const

/** Fold 3 visual scale bar and four score-band explanation cards. */
export function HowItWorksScoreBandsSection() {
  return (
    <div className="bg-surface-soft">
      <Section
        id="score-bands"
        tag="LOVE CALCULATOR SCORE BANDS"
        title="What Does Your Love Score Mean?"
        subtitle="See how each love percentage from our love calculator by name matches a playful compatibility message."
      >
        <div className="rounded-[24px] border border-border-soft bg-surface-card p-5 shadow-card sm:p-6">
          <div className="flex items-center justify-between text-xs font-bold text-ink sm:text-sm">
            <span>0%</span>
            <span>100%</span>
          </div>

          <div
            className="mt-3 h-4 w-full rounded-full bg-gradient-to-r from-[#f8c4d4] via-[#d7698f] to-brand"
            role="img"
            aria-label="Love compatibility scale from 0 percent to 100 percent with markers at 40 percent, 70 percent, and 90 percent"
          />

          <div className="relative mt-3 grid grid-cols-3 text-xs font-semibold text-ink-muted">
            <div className="flex justify-start pl-[18%] sm:pl-[28%]">
              <span className="rounded-full bg-surface-pill px-2.5 py-0.5 text-brand">40%</span>
            </div>
            <div className="flex justify-center">
              <span className="rounded-full bg-surface-pill px-2.5 py-0.5 text-brand">70%</span>
            </div>
            <div className="flex justify-end pr-[8%] sm:pr-[12%]">
              <span className="rounded-full bg-surface-pill px-2.5 py-0.5 text-brand">90%</span>
            </div>
          </div>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {SCORE_BANDS.map((band) => (
            <article
              key={band.range}
              className={`rounded-[22px] border p-5 shadow-card transition hover:-translate-y-0.5 sm:p-6 ${band.cardClass}`}
            >
              <p className={`text-xl font-extrabold tracking-tight sm:text-2xl ${band.rangeClass}`}>
                {band.range}
              </p>
              <h3 className="mt-2 text-lg font-bold text-ink">{band.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{band.description}</p>
            </article>
          ))}
        </div>
      </Section>
    </div>
  )
}
