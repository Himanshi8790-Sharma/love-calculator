"use client";

import {
  ArrowUp,
  Check,
  Copy,
  Flame,
  Hash,
  Heart,
  Sparkles,
} from "lucide-react";
import { useState } from "react";
import { Section } from "@/components/ui/Section";
import type { FlamesLetter, FlamesResultDetails } from "@/lib/flames";

const RING_RADIUS = 50;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

const LETTER_SCORE_PERCENT: Record<FlamesLetter, number> = {
  F: 82,
  L: 94,
  A: 88,
  M: 96,
  E: 74,
  S: 80,
};

function ResultRing({ value, label }: { value: number; label: string }) {
  const offset =
    RING_CIRCUMFERENCE * (1 - Math.max(0, Math.min(100, value)) / 100);
  return (
    <div className="relative mx-auto flex h-[132px] w-[132px] items-center justify-center">
      <svg
        className="h-full w-full -rotate-90"
        viewBox="0 0 120 120"
        aria-hidden="true"
      >
        <circle
          cx="60"
          cy="60"
          r={RING_RADIUS}
          fill="none"
          stroke="#fbe6ee"
          strokeWidth="10"
        />
        <circle
          cx="60"
          cy="60"
          r={RING_RADIUS}
          fill="none"
          stroke="url(#flamesResultRing)"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={RING_CIRCUMFERENCE}
          strokeDashoffset={offset}
          className="transition-[stroke-dashoffset] duration-700 ease-out"
        />
        <defs>
          <linearGradient
            id="flamesResultRing"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="0%"
          >
            <stop offset="0%" stopColor="#a12651" />
            <stop offset="100%" stopColor="#861b41" />
          </linearGradient>
        </defs>
      </svg>
      <span className="absolute text-3xl font-extrabold tracking-tight text-brand">
        {label}
      </span>
    </div>
  );
}

/** Fold 2 FLAMES result display card (shows illustrative sample before calculation). */
export function FlamesResultSection({
  result,
}: {
  result: FlamesResultDetails | null;
}) {
  const [copied, setCopied] = useState(false);

  async function handleCopy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  }

  if (!result) {
    return (
      <Section
        id="flames-result"
        tag="FLAMES Love Calculator Result"
        title="Sample FLAMES Love Calculator Result"
        subtitle="Preview how your FLAMES outcome looks once you enter two names into our love calculator above."
      >
        <div className="mx-auto max-w-[460px] rounded-[28px] border border-border-soft bg-surface-card p-6 text-center shadow-calculator sm:p-8">
          <div className="inline-flex flex-wrap items-center justify-center gap-2 text-base font-bold text-ink">
            <span>Romeo</span>
            <Heart
              className="size-4 fill-brand text-brand"
              aria-hidden="true"
            />
            <span>Juliet</span>
          </div>

          <div className="mt-5">
            <ResultRing value={90} label="90%" />
          </div>

          <h3 className="mt-4 text-2xl font-bold text-ink">Lovers</h3>
          <p className="mt-1 text-sm font-medium text-ink-muted">
            Cosmic Soulmates!
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border-soft bg-surface-tint px-3.5 py-1.5 text-xs font-semibold text-ink sm:text-sm">
              <Flame className="size-3.5 text-brand" aria-hidden="true" />
              Chemistry: 100%
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border-soft bg-surface-tint px-3.5 py-1.5 text-xs font-semibold text-ink sm:text-sm">
              <Sparkles className="size-3.5 text-brand" aria-hidden="true" />
              Compatibility: 88%
            </span>
          </div>

          <p className="mt-5 text-sm leading-relaxed text-ink-muted">
            This is an illustrative sample result only. Enter your names above
            to get your real FLAMES match, just like a love calculator by name
            with a classic twist.
          </p>

          <div className="mt-6 flex flex-col gap-2.5">
            <a
              href="#flames-calculator"
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 text-sm font-semibold text-white transition hover:bg-brand-hover"
            >
              <ArrowUp className="size-4" aria-hidden="true" />
              <span>Calculate Your Names</span>
            </a>
            <a
              href="#flames-example"
              className="inline-flex min-h-11 w-full items-center justify-center rounded-xl border border-border-soft bg-surface-page px-4 text-sm font-semibold text-brand transition hover:bg-surface-tint"
            >
              See Letter Elimination Demo
            </a>
          </div>
        </div>
      </Section>
    );
  }

  const vibePercent = LETTER_SCORE_PERCENT[result.outcome.letter];
  const shareSummary = `${result.firstName} ♥ ${result.secondName} got "${result.outcome.letter} — ${result.outcome.title}" (${result.outcome.badge}) on LoveCalculator FLAMES!`;

  return (
    <Section
      id="flames-result"
      tag="Your FLAMES Love Calculator Result"
      title={`${result.firstName} & ${result.secondName} — ${result.outcome.title}`}
      subtitle="Matching letters canceled out cleanly to reveal your playful FLAMES outcome."
    >
      <div className="mx-auto max-w-3xl rounded-[28px] border border-border-soft bg-surface-card p-6 text-center shadow-calculator sm:p-8">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-badge px-4 py-1 text-xs font-bold tracking-wider text-brand uppercase">
          <Sparkles className="size-3.5" aria-hidden="true" />{" "}
          {result.outcome.badge}
        </span>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-lg font-bold text-ink sm:text-xl">
          <span className="[overflow-wrap:anywhere]">{result.firstName}</span>
          <Heart
            className="size-4 fill-brand text-brand shrink-0"
            aria-hidden="true"
          />
          <span className="[overflow-wrap:anywhere]">{result.secondName}</span>
        </div>

        {result.shipName && (
          <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-border-badge bg-surface-tint px-4 py-1 text-xs font-semibold text-ink sm:text-sm">
            <span className="text-brand">Ship Name:</span>
            <span className="font-bold">{result.shipName}</span>
          </div>
        )}

        <div className="mt-5">
          <ResultRing value={vibePercent} label={result.outcome.letter} />
        </div>

        <h3 className="mt-4 text-2xl font-bold text-ink sm:text-3xl">
          {result.outcome.title}
        </h3>
        <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-ink-muted sm:text-base">
          {result.outcome.summary}
        </p>

        <div className="mt-6 grid gap-3 text-left sm:grid-cols-2">
          <div className="rounded-2xl border border-border-soft bg-surface-tint p-4">
            <p className="flex items-center gap-1.5 text-xs font-bold text-brand uppercase">
              <Hash className="size-3.5" aria-hidden="true" /> Letter Count
            </p>
            <p className="mt-1 text-sm font-bold text-ink sm:text-base">
              {result.remainingCount} remaining ({result.cancelledCount} paired
              &amp; canceled)
            </p>
          </div>
          <div className="rounded-2xl border border-border-soft bg-surface-tint p-4">
            <p className="flex items-center gap-1.5 text-xs font-bold text-brand uppercase">
              <Sparkles className="size-3.5" aria-hidden="true" /> Playful
              Prediction
            </p>
            <p className="mt-1 text-xs leading-5 text-ink-muted sm:text-sm">
              {result.outcome.prediction}
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => handleCopy(shareSummary)}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-brand px-5 text-sm font-semibold text-white transition hover:bg-brand-hover"
          >
            {copied ? (
              <>
                <Check className="size-4" aria-hidden="true" />
                <span>Result Copied</span>
              </>
            ) : (
              <>
                <Copy className="size-4" aria-hidden="true" />
                <span>Share This Spark</span>
              </>
            )}
          </button>

          <a
            href="#flames-calculator"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border-soft bg-surface-page px-5 text-sm font-semibold text-brand transition hover:bg-surface-tint"
          >
            <ArrowUp className="size-4" aria-hidden="true" />
            <span>Try Another Pair</span>
          </a>
        </div>
      </div>
    </Section>
  );
}
