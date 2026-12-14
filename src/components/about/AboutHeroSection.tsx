import { ArrowDown, ArrowRight, Heart, Lock, Sparkles } from "lucide-react";
import Link from "next/link";
import { CONTAINER_CLASS, PRIMARY_BUTTON_CLASS } from "@/data/content";

const BRAND_STATS = [
  { label: "100% Free", detail: "No sign-ups or subscriptions", Icon: Heart },
  {
    label: "Private by Design",
    detail: "Processed cleanly in your browser",
    Icon: Lock,
  },
  {
    label: "7+ Fun Tools",
    detail: "Love, Crush, Zodiac & FLAMES",
    Icon: Sparkles,
  },
] as const;

/** Fold 1 hero brand introduction section for the About Us page. */
export function AboutHeroSection() {
  return (
    <section
      aria-labelledby="about-hero-heading"
      className="overflow-hidden border-b border-border-hero bg-[radial-gradient(ellipse_at_85%_20%,#f9dce7,transparent_58%),linear-gradient(125deg,#fff8f7,#fff0f4)] py-12 sm:py-16 lg:py-20"
    >
      <div
        className={`${CONTAINER_CLASS} grid gap-8 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:items-center lg:gap-12`}
      >
        <div className="min-w-0">
          <span className="inline-flex max-w-full items-center gap-2 rounded-full border border-border-badge bg-white/80 px-4 py-1.5 text-xs font-bold tracking-[0.06em] text-brand uppercase sm:text-sm">
            <Heart
              className="size-3.5 shrink-0 fill-brand text-brand"
              aria-hidden="true"
            />
            <span>ABOUT OUR LOVE CALCULATOR</span>
          </span>

          <h1
            id="about-hero-heading"
            className="mt-4 break-words text-3xl font-extrabold leading-tight tracking-[-0.025em] text-ink sm:text-4xl lg:text-[2.75rem]"
          >
            Bringing{" "}
            <em className="font-semibold italic text-brand-accent">
              Playful Spark
            </em>{" "}
            to Every Love Calculator Name &amp; Connection
          </h1>

          <p className="mt-4 max-w-[58ch] text-base leading-relaxed text-ink-muted sm:text-[1.0625rem]">
            LoveCalculator is a free love calculator for quick laughs, cozy date
            night icebreakers and name games with a flashback. Love calculators
            like Instant Love, any zodiac sign, or classic FLAMES are smooth, no
            clutter, no ads, no sign-up gate.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3.5">
            <Link
              href="/calculator"
              className={`${PRIMARY_BUTTON_CLASS} px-7 text-sm sm:text-base`}
            >
              <span>Try the Love Calculator</span>
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <a
              href="#about-story"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-border-soft bg-surface-card px-6 text-sm font-semibold text-ink transition hover:border-brand/40 hover:bg-surface-tint sm:text-base"
            >
              <span>Read Our Story</span>
              <ArrowDown className="size-4 text-brand" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="min-w-0 rounded-[28px] border border-white bg-surface-card p-6 shadow-calculator sm:p-8">
          <p className="text-xs font-bold tracking-[0.08em] text-brand uppercase">
            OUR BRAND PROMISE
          </p>
          <h2 className="mt-2 text-2xl font-bold text-ink">
            Built for Lighthearted Joy &amp; Everyday Curiosity
          </h2>
          <p className="mt-2 text-sm leading-6 text-ink-muted">
            A Love Name message you submit from LoveCalculator adheres to 3
            rules, ensuring your Love percentage is Hot, Snappy, and Respectful.
          </p>

          <div className="mt-6 space-y-3">
            {BRAND_STATS.map(({ label, detail, Icon }) => (
              <div
                key={label}
                className="flex items-center gap-3.5 rounded-2xl border border-border-soft bg-surface-tint px-4 py-3.5"
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white text-brand ring-1 ring-border-soft">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-ink sm:text-base">
                    {label}
                  </p>
                  <p className="text-xs text-ink-muted sm:text-sm">{detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
