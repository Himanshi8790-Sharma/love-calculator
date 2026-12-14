import { Gift, Layers, LayoutGrid, Repeat, Share2, Zap } from "lucide-react";
import { Section } from "@/components/ui/Section";

const WHY_CHOOSE_ITEMS = [
  {
    title: "Free to Use",
    description: "Explore every result without a subscription or sign-up.",
    Icon: Gift,
  },
  {
    title: "Instant Results",
    description: "Calculate your love percentage in no time.",
    Icon: Zap,
  },
  {
    title: "Easy Interface",
    description: "An easy and pure mobile, tablet and desktop experience.",
    Icon: LayoutGrid,
  },
  {
    title: "Multiple Modes",
    description:
      "Use just one love calculator to learn more about Love, Crush, Dating, Marriage and Friends.",
    Icon: Layers,
  },
  {
    title: "Consistent Results",
    description: "The same names and mode always return the same score.",
    Icon: Repeat,
  },
  {
    title: "Fun to Share",
    description:
      "Discuss fun outcomes like crush check or truth about a soul mate match with friends or partners.",
    Icon: Share2,
  },
] as const;

/** Fold 4 Why Choose LoveCalculator six-card feature showcase. */
export function AboutWhyChooseSection() {
  return (
    <Section
      id="why-choose-LoveCalculator"
      tag="WHY CHOOSE OUR LOVE CALCULATOR"
      title="Why People Love Checking Their Score on Our Love Calculator?"
      subtitle="Designed for clarity, rapidity, fun sharing, no clutter."
    >
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {WHY_CHOOSE_ITEMS.map(({ title, description, Icon }) => (
          <article
            key={title}
            className="flex min-w-0 flex-col rounded-[24px] border border-border-soft bg-surface-card p-6 shadow-card transition hover:-translate-y-0.5 sm:p-7"
          >
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-surface-pill text-brand">
              <Icon className="h-6 w-6" aria-hidden="true" />
            </span>
            <h3 className="mt-5 text-lg font-bold text-ink sm:text-xl">
              {title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted sm:text-[0.9375rem]">
              {description}
            </p>
          </article>
        ))}
      </div>
    </Section>
  );
}
