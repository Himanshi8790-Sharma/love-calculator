"use client";

import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  ChevronRight,
  Clock,
  Copy,
  List,
  Sparkles,
  User,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import type { BlogPost } from "@/data/blog";
import { CONTAINER_CLASS, PRIMARY_BUTTON_CLASS } from "@/data/content";

type BlogDetailViewProps = {
  post: BlogPost;
  relatedPosts: readonly BlogPost[];
};

function formatTocLabel(heading: string): string {
  return heading.replace(/^\d+\.\s*/, "");
}

/** Clean editorial blog detail view with left TOC sidebar, right article body, and related guides. */
export function BlogDetailView({ post, relatedPosts }: BlogDetailViewProps) {
  const [copied, setCopied] = useState(false);
  const [activeSectionId, setActiveSectionId] = useState<string>(
    post.sections[0]?.id ?? "",
  );

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable
    }
  }

  return (
    <>
      {/* Article Header */}
      <section className="border-b border-border-hero bg-[radial-gradient(ellipse_at_85%_20%,#f9dce7,transparent_58%),linear-gradient(125deg,#fff8f7,#fff0f4)] py-10 sm:py-14">
        <div className={CONTAINER_CLASS}>
          <div className="mx-auto max-w-4xl">
            <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-ink-muted sm:text-sm"
            >
              <Link href="/" className="hover:text-brand">
                Home
              </Link>
              <ChevronRight className="size-3.5 shrink-0" aria-hidden="true" />
              <Link href="/blog" className="hover:text-brand">
                Blog
              </Link>
              <ChevronRight className="size-3.5 shrink-0" aria-hidden="true" />
              <span className="text-brand">{post.category}</span>
            </nav>

            <div className="mt-5 flex flex-wrap items-center gap-3 text-xs font-semibold text-ink-muted sm:text-sm">
              <span className="rounded-full border border-border-badge bg-white/85 px-3.5 py-1 text-brand">
                {post.category}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="size-3.5 text-brand" aria-hidden="true" />
                {post.publishedAt}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="size-3.5 text-brand" aria-hidden="true" />
                {post.readTime}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <User className="size-3.5 text-brand" aria-hidden="true" />
                {post.author}
              </span>
            </div>

            <h1 className="mt-4 break-words text-3xl font-extrabold leading-tight tracking-[-0.025em] text-ink sm:text-4xl lg:text-[2.65rem]">
              {post.title}
            </h1>

            <p className="mt-4 max-w-[62ch] text-base leading-relaxed text-ink-muted sm:text-lg">
              {post.excerpt}
            </p>
          </div>
        </div>
      </section>

      {/* Main Content + Left Sidebar */}
      <section className="bg-surface-page py-10 sm:py-14">
        <div className={CONTAINER_CLASS}>
          <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
            {/* Left Sidebar (Desktop Left, Stacks Cleanly Below Article on Mobile) */}
            <aside className="order-2 min-w-0 space-y-6 lg:sticky lg:top-24 lg:order-1 lg:col-span-4">
              {/* Structured Table of Contents Card */}
              <div className="rounded-[24px] border border-border-soft bg-surface-card p-6 shadow-card">
                <div className="flex items-center gap-2.5 border-b border-border-soft pb-3.5">
                  <List
                    className="size-4 shrink-0 text-ink"
                    aria-hidden="true"
                  />
                  <p className="text-xs font-extrabold tracking-[0.08em] text-ink uppercase">
                    Table of Contents
                  </p>
                </div>

                <nav
                  aria-label="Table of contents"
                  className="mt-4 space-y-2.5"
                >
                  {post.sections.map((section, index) => {
                    const num = String(index + 1).padStart(2, "0");
                    const label = formatTocLabel(section.heading);
                    const isActive = activeSectionId === section.id;

                    return (
                      <div key={section.id} className="space-y-2">
                        <a
                          href={`#${section.id}`}
                          onClick={() => setActiveSectionId(section.id)}
                          className={`flex items-start gap-3 rounded-2xl px-3.5 py-2.5 text-sm leading-snug transition ${
                            isActive
                              ? "border border-border-badge bg-surface-tint/65 font-bold text-brand shadow-xs"
                              : "border border-transparent font-medium text-ink hover:bg-surface-tint/50 hover:text-brand"
                          }`}
                        >
                          <span
                            className={`mt-0.5 shrink-0 font-mono text-xs font-bold tabular-nums ${
                              isActive ? "text-brand" : "text-ink-muted/75"
                            }`}
                          >
                            {num}
                          </span>
                          <span className="min-w-0">{label}</span>
                        </a>

                        {section.tocSubitems &&
                          section.tocSubitems.length > 0 && (
                            <ul className="space-y-2 pl-9 pr-2 pt-0.5 text-xs leading-relaxed text-ink-muted sm:text-[0.8125rem]">
                              {section.tocSubitems.map((subitem) => (
                                <li
                                  key={subitem}
                                  className="flex items-start gap-2.5"
                                >
                                  <span
                                    className="mt-1.5 size-1.5 shrink-0 rounded-full bg-border-badge"
                                    aria-hidden="true"
                                  />
                                  <a
                                    href={`#${section.id}`}
                                    onClick={() =>
                                      setActiveSectionId(section.id)
                                    }
                                    className="transition hover:text-brand"
                                  >
                                    {subitem}
                                  </a>
                                </li>
                              ))}
                            </ul>
                          )}
                      </div>
                    );
                  })}
                </nav>
              </div>

              {/* Try LoveCalculator Card */}
              {/* <div className="rounded-[24px] border border-border-soft bg-surface-tint p-6 shadow-card">
                <p className="text-xs font-bold tracking-[0.08em] text-brand uppercase">
                  Try LoveCalculator
                </p>
                <h2 className="mt-2 text-xl font-bold text-ink">Ready to Test Your Score?</h2>
                <p className="mt-2 text-sm leading-6 text-ink-muted">
                  Put these concepts to the test right now with our free Love, Zodiac, or FLAMES
                  calculators.
                </p>
                <div className="mt-5 flex flex-col gap-2.5">
                  <Link href="/calculator" className={`${PRIMARY_BUTTON_CLASS} w-full text-sm`}>
                    <span>Open Love Calculator</span>
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/flames-calculator"
                    className="inline-flex min-h-11 w-full items-center justify-center rounded-full border border-border-soft bg-surface-card px-4 text-sm font-semibold text-brand transition hover:bg-surface-soft"
                  >
                    Play FLAMES Game
                  </Link>
                </div>
              </div> */}
            </aside>

            {/* Right Article Body */}
            <article className="order-1 min-w-0 rounded-[28px] border border-border-soft bg-surface-card p-6 shadow-sm sm:p-10 lg:order-2 lg:col-span-8">
              {/* Quick Highlights Box */}
              <div className="rounded-2xl border border-border-soft bg-surface-tint p-5">
                <p className="flex items-center gap-2 text-xs font-bold tracking-wider text-brand uppercase">
                  <Sparkles className="size-3.5" aria-hidden="true" />
                  <span>Quick Highlights</span>
                </p>
                <ul className="mt-3 space-y-2 text-sm leading-6 text-ink">
                  {post.highlights.map((point) => (
                    <li key={point} className="flex items-start gap-2.5">
                      <span
                        className="mt-2 size-1.5 shrink-0 rounded-full bg-brand"
                        aria-hidden="true"
                      />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 space-y-8 divide-y divide-border-soft/70">
                {post.sections.map((section) => (
                  <section
                    key={section.id}
                    id={section.id}
                    className="scroll-mt-24 pt-7 first:pt-0"
                  >
                    <h2 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
                      {section.heading}
                    </h2>

                    <div className="mt-3 space-y-3.5 text-sm leading-7 text-ink-muted sm:text-base">
                      {section.paragraphs.map((paragraph, index) => (
                        <p key={index}>{paragraph}</p>
                      ))}
                    </div>

                    {section.bullets && section.bullets.length > 0 && (
                      <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-7 text-ink-muted sm:text-base">
                        {section.bullets.map((bullet) => (
                          <li key={bullet}>{bullet}</li>
                        ))}
                      </ul>
                    )}

                    {section.callout && (
                      <div className="mt-5 rounded-2xl border border-border-badge bg-surface-soft/70 p-4 sm:p-5">
                        <p className="text-xs font-bold tracking-wider text-brand uppercase">
                          {section.callout.title}
                        </p>
                        <p className="mt-1.5 text-sm leading-relaxed text-ink">
                          {section.callout.text}
                        </p>
                      </div>
                    )}
                  </section>
                ))}
              </div>

              {/* Article Footer Actions */}
              <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-border-soft pt-6">
                <Link
                  href="/blog"
                  className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-brand transition hover:underline"
                >
                  <ArrowLeft className="size-4 shrink-0" aria-hidden="true" />
                  <span>Back to All Articles</span>
                </Link>

                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="inline-flex min-h-10 items-center gap-2 rounded-full border border-border-soft bg-surface-tint px-4 py-2 text-xs font-semibold text-brand transition hover:bg-surface-soft sm:text-sm"
                >
                  {copied ? (
                    <>
                      <Check className="size-4" aria-hidden="true" />
                      <span>Link Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="size-4" aria-hidden="true" />
                      <span>Copy Article Link</span>
                    </>
                  )}
                </button>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* Related Articles */}
      {relatedPosts.length > 0 && (
        <section className="mb-12 bg-surface-soft py-12 sm:mb-16 sm:py-16">
          <div className={CONTAINER_CLASS}>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-bold tracking-[0.08em] text-brand uppercase">
                  Keep Reading
                </p>
                <h2 className="mt-2 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                  More From the LoveCalculator Blog
                </h2>
              </div>
              <Link
                href="/blog"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline"
              >
                <span>View all articles</span>
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {relatedPosts.map((item) => (
                <article
                  key={item.slug}
                  className="flex min-w-0 flex-col justify-between rounded-[24px] border border-border-soft bg-surface-card p-6 shadow-card transition hover:-translate-y-0.5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                      <span className="rounded-full bg-surface-pill px-3 py-1 text-brand">
                        {item.category}
                      </span>
                      <span className="text-ink-muted">{item.readTime}</span>
                    </div>
                    <h3 className="mt-4 text-lg font-bold leading-snug text-ink">
                      <Link
                        href={`/blog/${item.slug}`}
                        className="hover:text-brand"
                      >
                        {item.title}
                      </Link>
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-ink-muted">
                      {item.excerpt}
                    </p>
                  </div>

                  <Link
                    href={`/blog/${item.slug}`}
                    className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:text-brand-hover"
                  >
                    <span>Read Guide</span>
                    <ArrowRight className="size-3.5" aria-hidden="true" />
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
