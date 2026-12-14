"use client";

import {
  Check,
  Copy,
  Headphones,
  Mail,
  MessageSquare,
  Sparkles,
} from "lucide-react";
import { useState } from "react";
import { ContactFormCard } from "@/components/ContactFormCard";
import { CONTAINER_CLASS } from "@/data/content";

const CONTACT_EMAIL = "hello@lovecalculatorname.com.co";

const LEFT_ITEMS = [
  {
    title: "Questions & Support",
    description: "Get help with any love calculator question",
    Icon: MessageSquare,
  },
  {
    title: "Ideas & Feedback",
    description: "Your ideas help us improve",
    Icon: Sparkles,
  },
] as const;

/** Fold 2 split contact section with dark burgundy conversation card on left and form card on right. */
export function ContactSplitSection() {
  const [copied, setCopied] = useState(false);

  async function handleCopyEmail() {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable
    }
  }

  return (
    <section id="contact-form" className="bg-surface-page py-14 sm:py-20">
      <div
        className={`${CONTAINER_CLASS} grid gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-stretch lg:gap-10`}
      >
        {/* Left Conversation Card */}
        <div className="relative flex min-w-0 flex-col justify-between overflow-hidden rounded-[28px] bg-brand-deep p-6 text-white shadow-calculator sm:p-8">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-14 -top-14 size-48 rounded-full border border-white/10"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-6 -top-6 size-28 rounded-full border border-white/10"
          />

          <div className="relative z-10 min-w-0">
            <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-white/10 text-white ring-1 ring-white/15">
              <Headphones className="size-5" aria-hidden="true" />
            </span>

            <h2 className="mt-6 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
              <span className="block">Let&apos;s Start a</span>
              <span className="block font-semibold italic text-surface-soft">
                Conversation.
              </span>
            </h2>

            <p className="mt-4 max-w-[38ch] text-sm leading-relaxed text-white/85 sm:text-base">
              Have a question about our love calculator or something to share?
              We&apos;re here to listen, help and make your LoveCalculator
              experience better.
            </p>

            <div className="mt-7 space-y-4">
              {LEFT_ITEMS.map(({ title, description, Icon }) => (
                <div key={title} className="flex items-start gap-3.5">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white/10 text-surface-soft ring-1 ring-white/15">
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-white sm:text-base">
                      {title}
                    </p>
                    <p className="text-xs text-white/80 sm:text-sm">
                      {description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="relative z-10 mt-8 space-y-4">
            <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
              <p className="flex items-center gap-2 text-xs font-semibold text-white/80">
                <Mail className="size-3.5 shrink-0" aria-hidden="true" />
                <span>Email Us Directly</span>
              </p>

              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2.5">
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="min-w-0 text-sm font-bold text-white [overflow-wrap:anywhere] hover:underline sm:text-[0.9375rem]"
                >
                  {CONTACT_EMAIL}
                </a>

                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-lg border border-white/20 bg-white/15 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white/25"
                >
                  {copied ? (
                    <>
                      <Check className="size-3.5" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="size-3.5" aria-hidden="true" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <p className="flex items-center gap-2 text-xs text-white/85">
              <span
                className="size-2 shrink-0 rounded-full bg-surface-soft"
                aria-hidden="true"
              />
              <span>We&apos;re always happy to hear from you.</span>
            </p>
          </div>
        </div>

        {/* Right Form Card */}
        <div className="min-w-0 rounded-[28px] border border-border-soft bg-surface-card p-6 shadow-calculator sm:p-8">
          <ContactFormCard />
        </div>
      </div>
    </section>
  );
}
