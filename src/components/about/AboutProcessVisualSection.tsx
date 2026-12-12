import { ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { Section } from '@/components/ui/Section'
import { PRIMARY_BUTTON_CLASS } from '@/data/content'

const VISUAL_STAGES = [
  {
    step: 'Step 01',
    title: 'Enter Two Names',
    caption: 'Select any two names and set to Love, Crush, Dating, Marriage or Friends mode.',
    visual: (
      <svg
        viewBox="0 0 260 150"
        className="h-auto w-full"
        role="img"
        aria-label="Illustration of two name input fields for Alex and Jamie"
      >
        <rect x="8" y="8" width="244" height="134" rx="18" fill="#fffaf9" stroke="#eed8e0" strokeWidth="1.5" />
        <rect x="26" y="26" width="90" height="10" rx="5" fill="#edc6d4" />
        <rect x="26" y="42" width="208" height="30" rx="10" fill="#ffffff" stroke="#eed8e0" strokeWidth="1.5" />
        <text x="40" y="61" fill="#391b29" fontSize="12" fontWeight="600">
          Alex
        </text>
        <rect x="26" y="82" width="110" height="10" rx="5" fill="#edc6d4" />
        <rect x="26" y="98" width="208" height="30" rx="10" fill="#ffffff" stroke="#eed8e0" strokeWidth="1.5" />
        <text x="40" y="117" fill="#391b29" fontSize="12" fontWeight="600">
          Jamie
        </text>
      </svg>
    ),
  },
  {
    step: 'Step 02',
    title: 'Clean, Sort & Hash',
    caption:
      "Each of these love names is standardised and alphabetised, so that it's an even bet that they're typed in order.",
    visual: (
      <svg
        viewBox="0 0 260 150"
        className="h-auto w-full"
        role="img"
        aria-label="Illustration showing alphabetical sorting and repeatable text formula"
      >
        <rect x="8" y="8" width="244" height="134" rx="18" fill="#fffaf9" stroke="#eed8e0" strokeWidth="1.5" />
        <rect x="28" y="26" width="90" height="32" rx="16" fill="#fcecf2" stroke="#edc6d4" />
        <text x="73" y="46" textAnchor="middle" fill="#861b41" fontSize="12" fontWeight="700">
          alex
        </text>
        <rect x="142" y="26" width="90" height="32" rx="16" fill="#fcecf2" stroke="#edc6d4" />
        <text x="187" y="46" textAnchor="middle" fill="#861b41" fontSize="12" fontWeight="700">
          jamie
        </text>
        <line x1="120" y1="42" x2="140" y2="42" stroke="#861b41" strokeWidth="2" />
        <rect x="44" y="76" width="172" height="46" rx="14" fill="#861b41" />
        <text x="130" y="96" textAnchor="middle" fill="#fcecf2" fontSize="10" fontWeight="600">
          REPEATABLE FORMULA
        </text>
        <text x="130" y="113" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="700">
          Normalized + Sorted Key
        </text>
      </svg>
    ),
  },
  {
    step: 'Step 03',
    title: 'Instant Compatibility Score',
    caption: 'The 0-100% love percentage and a subtext message for the match will appear onscreen.',
    visual: (
      <svg
        viewBox="0 0 260 150"
        className="h-auto w-full"
        role="img"
        aria-label="Illustration of 92 percent compatibility meter result"
      >
        <rect x="8" y="8" width="244" height="134" rx="18" fill="#fffaf9" stroke="#eed8e0" strokeWidth="1.5" />
        <circle cx="130" cy="64" r="38" fill="none" stroke="#fbe6ee" strokeWidth="8" />
        <circle
          cx="130"
          cy="64"
          r="38"
          fill="none"
          stroke="#861b41"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray="239"
          strokeDashoffset="24"
          transform="rotate(-90 130 64)"
        />
        <text x="130" y="69" textAnchor="middle" fill="#861b41" fontSize="20" fontWeight="800">
          92%
        </text>
        <rect x="52" y="112" width="156" height="22" rx="11" fill="#fae5ed" />
        <text x="130" y="127" textAnchor="middle" fill="#861b41" fontSize="11" fontWeight="700">
          Made of Magic!
        </text>
      </svg>
    ),
  },
] as const

/** Fold 5 visual illustration walkthrough of how the calculator works (non-interactive infographic). */
export function AboutProcessVisualSection() {
  return (
    <div className="bg-surface-soft">
      <Section
        id="about-process"
        tag="HOW OUR LOVE CALCULATOR WORKS"
        title="How Our Love Calculator Turns Names Into a Score?"
        subtitle="Conclusion: Even a glance at the three steps run internally within your web browser when you are accessing a love calculator by name."
      >
        <div className="rounded-[28px] border border-border-soft bg-surface-card p-5 shadow-calculator sm:p-8">
          <div className="grid gap-6 md:grid-cols-3">
            {VISUAL_STAGES.map(({ step, title, caption, visual }) => (
              <article key={step} className="flex min-w-0 flex-col">
                <div className="overflow-hidden rounded-2xl border border-border-soft bg-surface-tint p-2.5">
                  {visual}
                </div>
                <span className="mt-4 inline-flex w-fit rounded-full bg-surface-pill px-3 py-1 text-xs font-bold text-brand">
                  {step}
                </span>
                <h3 className="mt-2.5 text-lg font-bold text-ink">{title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{caption}</p>
              </article>
            ))}
          </div>

          <div className="mt-7 flex justify-center border-t border-border-soft pt-6">
            <Link href="/how-it-works" className={`${PRIMARY_BUTTON_CLASS} px-7 text-sm sm:text-base`}>
              <span>Read the Full How It Works Guide</span>
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </Section>
    </div>
  )
}
