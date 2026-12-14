import { Heart, ShieldCheck, Smile, Sparkles } from "lucide-react";
import { Section } from "@/components/ui/Section";

const MISSION_VALUES = [
  {
    title: "Joyful Simplicity",
    description:
      "The various layout designs are clean, the type is friendly, and the checks look fast and don't seem like work whatsoever on any screen size.",
    Icon: Sparkles,
  },
  {
    title: "Privacy First",
    description:
      "All calculations are done during your browser session. Your love name entries are never stored, logged or shared.",
    Icon: ShieldCheck,
  },
  {
    title: "Honest Entertainment",
    description:
      "Openly created to be a fun icebreaker for smiles, date nights and lighthearted times, never as real relationship advice.",
    Icon: Heart,
  },
  {
    title: "Made for Everyone",
    description:
      "Thoughtful modes for crushes, couples, marriage, best friends, zodiac signs and FLAMES, all in one love generator style toolkit.",
    Icon: Smile,
  },
] as const;

/** Fold 3 Mission & Values four-card desktop row section. */
export function AboutMissionValuesSection() {
  return (
    <div className="bg-surface-soft">
      <Section
        id="mission-values"
        tag="LOVE CALCULATOR MISSION & VALUES"
        title="What Guides Our Love Calculator?"
        subtitle="You will find LoveCalculator warm, respectful and fun for all that put their hand in the calculator. This is because of four core values:"
      >
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {MISSION_VALUES.map(({ title, description, Icon }) => (
            <article
              key={title}
              className="flex min-w-0 flex-col rounded-[24px] border border-border-soft bg-surface-card p-6 shadow-card transition hover:-translate-y-0.5"
            >
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-surface-pill text-brand">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mt-5 text-lg font-bold text-ink">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                {description}
              </p>
            </article>
          ))}
        </div>
      </Section>
    </div>
  );
}
