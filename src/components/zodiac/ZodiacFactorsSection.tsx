import { Compass, Flame, HeartHandshake, Sparkles } from "lucide-react";
import { Section } from "@/components/ui/Section";
import { ZODIAC_SYMBOLS } from "@/components/zodiac/ZodiacHeroCalculatorSection";
import { ZODIAC_SIGNS } from "@/lib/zodiac";

const COMPATIBILITY_FACTORS = [
  {
    title: "Elemental Synergy",
    description:
      "Fire harmonizes well with Air, Earth resonates harmoniously with Water, and two signs of the same element are complementary, comfortable, easy.",
    Icon: Flame,
  },
  {
    title: "Sun Sign Traits",
    description:
      "It is the essence of your confidence, your speaking style and the way you express love in a love match.",
    Icon: Sparkles,
  },
  {
    title: "Ruling Planets & Energy",
    description:
      "Venus, Mars, Mercury and the Moon influence romantic pacing, humor and emotional openness.",
    Icon: Compass,
  },
  {
    title: "Trust & Shared Effort",
    description:
      "Sometimes there is value in contrasting signs, even when they are not exactly in opposition. When it comes to a soulmate match, a real love calculator is about effort as well, rather than an emphasis on stars.",
    Icon: HeartHandshake,
  },
] as const;

/** Fold 5 visual astrology wheel and explanation of compatibility factors. */
export function ZodiacFactorsSection() {
  return (
    <div className="bg-surface-soft">
      <Section
        id="zodiac-factors"
        tag="WHAT AFFECTS LOVE CALCULATOR RESULTS"
        title="What Affects Zodiac Compatibility in a Love Calculator?"
        subtitle="Four patterns are observable when looking at the ease with which two signs connect. Out of all of them, our Love Calculator takes them into consideration to get you a fun match."
      >
        <div className="grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-center">
          <div className="rounded-[28px] border border-border-soft bg-surface-card p-6 text-center shadow-calculator sm:p-8">
            <svg
              viewBox="0 0 320 320"
              className="mx-auto w-full max-w-[300px]"
              role="img"
              aria-label="Twelve-sign zodiac compatibility wheel showing harmonic geometry in LoveCalculator colors"
            >
              <circle
                cx="160"
                cy="160"
                r="144"
                fill="#fffaf9"
                stroke="#eed8e0"
                strokeWidth="2"
              />
              <circle
                cx="160"
                cy="160"
                r="108"
                fill="#fcecf2"
                stroke="#edc6d4"
                strokeWidth="1.5"
              />
              <circle
                cx="160"
                cy="160"
                r="64"
                fill="#ffffff"
                stroke="#861b41"
                strokeWidth="1.5"
              />

              {ZODIAC_SIGNS.map((sign, index) => {
                const angleRad = ((index * 30 - 90) * Math.PI) / 180;
                const gx = (160 + Math.cos(angleRad) * 126).toFixed(2);
                const gy = (160 + Math.sin(angleRad) * 126).toFixed(2);
                const ix = (160 + Math.cos(angleRad) * 64).toFixed(2);
                const iy = (160 + Math.sin(angleRad) * 64).toFixed(2);
                const ox = (160 + Math.cos(angleRad) * 108).toFixed(2);
                const oy = (160 + Math.sin(angleRad) * 108).toFixed(2);
                return (
                  <g key={sign}>
                    <line
                      x1={ix}
                      y1={iy}
                      x2={ox}
                      y2={oy}
                      stroke="#edc6d4"
                      strokeWidth="1"
                    />
                    <text
                      x={gx}
                      y={gy}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fill="#861b41"
                      fontSize="16"
                      fontWeight="700"
                    >
                      {ZODIAC_SYMBOLS[sign]}
                    </text>
                  </g>
                );
              })}

              <polygon
                points="160,96 215,192 105,192"
                fill="none"
                stroke="#a12651"
                strokeWidth="1.4"
                strokeDasharray="4 4"
              />
              <text
                x="160"
                y="154"
                textAnchor="middle"
                fill="#391b29"
                fontSize="12"
                fontWeight="700"
              >
                ELEMENT
              </text>
              <text
                x="160"
                y="172"
                textAnchor="middle"
                fill="#861b41"
                fontSize="12"
                fontWeight="700"
              >
                HARMONY
              </text>
            </svg>
            <p className="mt-4 text-sm text-ink-muted">
              Elements, traits, and planetary rulers function in tandem in all
              12 signs – like a love generator comparing both star signs at the
              same time.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {COMPATIBILITY_FACTORS.map(({ title, description, Icon }) => (
              <article
                key={title}
                className="flex flex-col rounded-[24px] border border-border-soft bg-surface-card p-6 shadow-card"
              >
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-surface-pill text-brand">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-lg font-bold text-ink">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                  {description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </Section>
    </div>
  );
}
