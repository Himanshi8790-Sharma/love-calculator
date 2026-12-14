"use client";

import {
  Check,
  Copy,
  Download,
  Link2,
  MessageCircle,
  RotateCcw,
  Share2,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Section } from "@/components/ui/Section";
import { PRIMARY_BUTTON_CLASS } from "@/data/content";
import { downloadResultAsPng } from "@/lib/downloadResultCard";
import type { LoveResultDetails } from "@/lib/resultDetails";

type ShareResultSectionProps = {
  details: LoveResultDetails;
};

export function ShareResultSection({ details }: ShareResultSectionProps) {
  const [copiedResult, setCopiedResult] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  function getShareUrl() {
    if (typeof window === "undefined") return "";
    return window.location.href;
  }

  function getShareText() {
    const traits = details.personalityTraits.map((t) => t.name).join(", ");
    return `${details.firstName} ♥ ${details.secondName} scored ${details.overallScore}% (${details.bandLabel}!) on LoveCalculator (${details.mode} Mode). Couple vibe: ${traits}.`;
  }

  async function handleCopyResult() {
    const shareUrl = getShareUrl();
    const payload = `${getShareText()}\n${shareUrl}`;
    try {
      await navigator.clipboard.writeText(payload);
      setCopiedResult(true);
      setTimeout(() => setCopiedResult(false), 2200);
    } catch {
      setCopiedResult(false);
    }
  }

  async function handleCopyLink() {
    const shareUrl = getShareUrl();
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      setCopiedLink(false);
    }
  }

  function handleWhatsAppShare() {
    const url = `https://wa.me/?text=${encodeURIComponent(`${getShareText()} ${getShareUrl()}`)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  }

  function handleFacebookShare() {
    const url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(getShareUrl())}&quote=${encodeURIComponent(getShareText())}`;
    window.open(url, "_blank", "noopener,noreferrer");
  }

  function handleTwitterShare() {
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(getShareText())}&url=${encodeURIComponent(getShareUrl())}`;
    window.open(url, "_blank", "noopener,noreferrer");
  }

  function handleDownloadImage() {
    downloadResultAsPng(details);
  }

  return (
    <div className="border-t border-border-soft bg-surface-page">
      <Section
        id="share-result"
        tag="Spread the Spark"
        title="Share Your Result"
        subtitle="Save a snapshot or send your match score to a friend, partner, or crush."
      >
        <div className="mx-auto max-w-3xl min-w-0 rounded-[28px] border border-border-soft bg-surface-card p-6 shadow-calculator sm:p-9">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <button
              type="button"
              onClick={handleCopyResult}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-border-soft bg-surface-input px-4 text-sm font-semibold text-ink transition hover:border-brand hover:text-brand"
            >
              {copiedResult ? (
                <>
                  <Check className="size-4 shrink-0 text-brand" />
                  <span>Result Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="size-4 shrink-0 text-brand" />
                  <span>Copy Result</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-border-soft bg-surface-input px-4 text-sm font-semibold text-ink transition hover:border-brand hover:text-brand"
            >
              {copiedLink ? (
                <>
                  <Check className="size-4 shrink-0 text-brand" />
                  <span>Link Copied!</span>
                </>
              ) : (
                <>
                  <Link2 className="size-4 shrink-0 text-brand" />
                  <span>Copy Shareable Link</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleWhatsAppShare}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-border-soft bg-surface-input px-4 text-sm font-semibold text-ink transition hover:border-brand hover:text-brand"
            >
              <MessageCircle className="size-4 shrink-0 text-brand" />
              <span>WhatsApp</span>
            </button>

            <button
              type="button"
              onClick={handleFacebookShare}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-border-soft bg-surface-input px-4 text-sm font-semibold text-ink transition hover:border-brand hover:text-brand"
            >
              <Share2 className="size-4 shrink-0 text-brand" />
              <span>Facebook</span>
            </button>

            <button
              type="button"
              onClick={handleTwitterShare}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-border-soft bg-surface-input px-4 text-sm font-semibold text-ink transition hover:border-brand hover:text-brand"
            >
              <Share2 className="size-4 shrink-0 text-brand" />
              <span>X (Twitter)</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadImage}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-border-badge bg-surface-tint px-4 text-sm font-semibold text-brand transition hover:bg-surface-badge"
            >
              <Download className="size-4 shrink-0" />
              <span>Download Result as Image</span>
            </button>
          </div>

          <div className="mt-7 border-t border-border-soft pt-6 text-center">
            <Link
              href="/"
              className={`${PRIMARY_BUTTON_CLASS} w-full px-7 py-3.5 text-center text-sm sm:w-auto sm:text-base`}
            >
              <RotateCcw className="size-4 shrink-0" />
              <span>Calculate Another Match</span>
            </Link>
            <p className="mt-4 text-xs leading-5 text-ink-muted sm:text-sm">
              For fun &amp; entertainment only — predictions and compatibility
              percentages do not represent real-life relationship assessments.
            </p>
          </div>
        </div>
      </Section>
    </div>
  );
}
