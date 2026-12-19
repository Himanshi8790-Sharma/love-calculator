"use client";

import {
  ArrowLeft,
  Calendar,
  Check,
  ChevronRight,
  Clock,
  Copy,
  Home,
  List,
  RefreshCw,
  Sparkles,
  Tag,
  User,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { BlogCard } from "@/components/blog/BlogCard";
import { BlogCoverImage } from "@/components/blog/BlogImage";
import {
  renderInlineMarkdown,
  renderMarkdownParagraphs,
} from "@/components/blog/MarkdownRenderer";
import { CONTAINER_CLASS } from "@/data/content";
import type { CmsBlogPost } from "@/lib/cms";
import { normalizeSectionsForDisplay } from "@/lib/markdown";

type BlogDetailViewProps = {
  post: CmsBlogPost;
  relatedPosts: readonly CmsBlogPost[];
};

function formatTocLabel(heading: string): string {
  return heading.replace(/^\d+\.\s*/, "");
}

function prepareHtmlAndToc(html: string): {
  headings: Array<{ id: string; heading: string }>;
  processedHtml: string;
} {
  const headings: Array<{ id: string; heading: string }> = [];
  const usedIds = new Set<string>();
  let idx = 1;

  const processedHtml = html.replace(
    /<h2([^>]*)>([\s\S]*?)<\/h2>/gi,
    (_full, attrs: string, inner: string) => {
      const plain = inner
        .replace(/<[^>]+>/g, "")
        .replace(/&nbsp;/gi, " ")
        .replace(/&rsquo;/gi, "’")
        .replace(/&amp;/gi, "&")
        .replace(/\s+/g, " ")
        .trim();
      const existingIdMatch = attrs.match(/\bid=["']([^"']+)["']/i);
      const baseId =
        existingIdMatch?.[1] ||
        plain
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-+|-+$/g, "") ||
        `section-${idx}`;

      let id = baseId;
      let suffix = 2;
      while (usedIds.has(id)) {
        id = `${baseId}-${suffix++}`;
      }
      usedIds.add(id);

      if (plain) {
        headings.push({ id, heading: plain });
      }
      idx += 1;

      if (existingIdMatch) {
        return `<h2${attrs}>${inner}</h2>`;
      }
      return `<h2 id="${id}"${attrs}>${inner}</h2>`;
    },
  );

  return { headings, processedHtml };
}

/** Editorial blog detail view matching reference split hero, left TOC sidebar, cover artwork, author card, and related articles. */
export function BlogDetailView({ post, relatedPosts }: BlogDetailViewProps) {
  const normalizedSections = normalizeSectionsForDisplay(post.sections);
  const htmlData =
    normalizedSections.length === 0 && post.contentHtml
      ? prepareHtmlAndToc(post.contentHtml)
      : null;

  const tocSections =
    normalizedSections.length > 0
      ? normalizedSections
      : (htmlData?.headings || []).map((h) => ({
          id: h.id,
          heading: h.heading,
          tocSubitems: undefined,
        }));

  const [copied, setCopied] = useState(false);
  const [activeSectionId, setActiveSectionId] = useState<string>(
    tocSections[0]?.id ?? "",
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
      {/* Split Article Header: Metadata Left, Cover Image Right */}
      <section className="overflow-hidden border-b border-border-hero bg-[radial-gradient(ellipse_at_85%_20%,#f9dce7,transparent_58%),linear-gradient(125deg,#fff8f7,#fff0f4)] py-10 sm:py-14">
        <div className={CONTAINER_CLASS}>
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-ink-muted sm:text-sm"
          >
            <Link
              href="/"
              className="inline-flex items-center gap-1 hover:text-brand"
            >
              <Home className="size-3.5 text-brand" aria-hidden="true" />
              <span>Home</span>
            </Link>
            <ChevronRight className="size-3.5 shrink-0" aria-hidden="true" />
            <Link href="/blog/" className="hover:text-brand">
              Blog
            </Link>
            <ChevronRight className="size-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate text-ink">{post.title}</span>
          </nav>

          <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-center lg:gap-10">
            {/* Left Info */}
            <div className="min-w-0">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border-badge bg-white/90 px-3.5 py-1 text-xs font-bold text-brand shadow-xs">
                {post.category}
              </span>

              <h1 className="mt-4 break-words text-3xl font-extrabold leading-tight tracking-[-0.025em] text-ink sm:text-4xl lg:text-[2.5rem]">
                {post.title}
              </h1>

              <p className="mt-3.5 max-w-[58ch] text-base leading-relaxed text-ink-muted sm:text-lg">
                {post.excerpt}
              </p>

              {/* Author + Date + Read Time Strip */}
              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-border-soft/80 pt-5 text-xs text-ink-muted sm:text-sm">
                <div className="flex items-center gap-2.5">
                  <span className="grid size-9 shrink-0 place-items-center text-brand ">
                    <User className="size-4" aria-hidden="true" />
                  </span>
                  <div className="leading-tight">
                    <p className="font-bold text-ink">{post.author.name}</p>
                    <p className="text-[11px] text-ink-muted sm:text-xs">
                      {post.author.role}
                    </p>
                  </div>
                </div>

                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Clock className="size-3.5 text-brand" aria-hidden="true" />
                  {post.readTime}
                </span>

                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Calendar className="size-3.5 text-brand" aria-hidden="true" />
                  Published: {post.publishedAt}
                </span>

                <span className="inline-flex items-center gap-1.5 font-medium">
                  <RefreshCw className="size-3.5 text-brand" aria-hidden="true" />
                  Updated: {post.updatedAt}
                </span>
              </div>
            </div>

            {/* Right Framed Cover Image */}
            <div className="min-w-0">
              <div className="overflow-hidden rounded-[24px] border border-white bg-surface-card p-2 shadow-calculator sm:rounded-[28px]">
                <div className="relative aspect-[16/9] overflow-hidden rounded-[18px] bg-surface-tint sm:rounded-[20px]">
                  <BlogCoverImage
                    src={post.image.src}
                    alt={post.image.alt}
                    priority
                    sizes="(max-width: 1024px) 100vw, 45vw"
                    className="object-contain"
                  />
                </div>
                {post.imageCaption && (
                  <p className="px-3 pt-2.5 pb-1 text-center text-xs text-ink-muted">
                    {post.imageCaption}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content + Left Sidebar */}
      <section className="bg-surface-page py-10 sm:py-14">
        <div className={CONTAINER_CLASS}>
          <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
            {/* Left Sticky Table of Contents Sidebar */}
            <aside className="order-2 min-w-0 space-y-6 lg:sticky lg:top-24 lg:order-1 lg:col-span-4">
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
                  {tocSections.length === 0 ? (
                    <p className="text-xs text-ink-muted">
                      Full article overview
                    </p>
                  ) : (
                    tocSections.map((section, index) => {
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
                  })
                  )}
                </nav>
              </div>
            </aside>

            {/* Right Article Body */}
            <article className="order-1 min-w-0 rounded-[28px] border border-border-soft bg-surface-card p-6 shadow-sm sm:p-10 lg:order-2 lg:col-span-8">
              {/* Quick Highlights Box */}
              {post.highlights.length > 0 && (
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
              )}

              {normalizedSections.length > 0 ? (
                <div className="blog-prose mt-8 space-y-8 divide-y divide-border-soft/70">
                  {normalizedSections.map((section) => (
                    <section
                      key={section.id}
                      id={section.id}
                      className="scroll-mt-24 pt-7 first:pt-0"
                    >
                      <h2 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
                        {section.heading}
                      </h2>

                      {section.paragraphs.length > 0 && (
                        <div className="mt-3.5 space-y-4 text-[15px] leading-[1.8] text-ink-muted sm:text-base">
                          {renderMarkdownParagraphs(section.paragraphs)}
                        </div>
                      )}

                      {section.subsections && section.subsections.length > 0 && (
                        <div className="mt-5 space-y-5">
                          {section.subsections.map((sub) => (
                            <div key={sub.id} id={sub.id} className="scroll-mt-24">
                              <h3 className="text-lg font-bold tracking-tight text-ink sm:text-xl">
                                {sub.title}
                              </h3>
                              <div className="mt-2 space-y-3 text-[15px] leading-[1.8] text-ink-muted sm:text-base">
                                {renderMarkdownParagraphs(sub.paragraphs)}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {section.tableData && section.tableData.headers.length > 0 && (
                        <div className="my-5 overflow-x-auto rounded-2xl border border-border-soft">
                          <table className="w-full border-collapse text-left text-xs sm:text-sm">
                            <thead className="bg-surface-tint text-ink">
                              <tr>
                                {section.tableData.headers.map((header, idx) => (
                                  <th
                                    key={idx}
                                    className="border-b border-border-soft px-4 py-2.5 font-bold"
                                  >
                                    {renderInlineMarkdown(header)}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-border-soft bg-white">
                              {section.tableData.rows.map((row, rIdx) => (
                                <tr key={rIdx}>
                                  {row.map((cell, cIdx) => (
                                    <td key={cIdx} className="px-4 py-2.5 text-ink-muted">
                                      {renderInlineMarkdown(cell)}
                                    </td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}

                      {section.bullets && section.bullets.length > 0 && (
                        <ul className="mt-4 list-disc space-y-2.5 pl-5 text-[15px] leading-7 text-ink-muted sm:text-base">
                          {section.bullets.map((bullet) => (
                            <li key={bullet}>{renderInlineMarkdown(bullet)}</li>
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
              ) : (
                <div
                  className="blog-prose mt-8 space-y-4 text-[15px] leading-[1.8] text-ink-muted sm:text-base [&_a]:font-semibold [&_a]:text-brand [&_a]:underline [&_blockquote]:my-5 [&_blockquote]:rounded-2xl [&_blockquote]:border [&_blockquote]:border-border-badge [&_blockquote]:bg-surface-soft/70 [&_blockquote]:p-4 [&_h2]:scroll-mt-24 [&_h2]:mt-8 [&_h2]:mb-3 [&_h2]:border-t [&_h2]:border-border-soft/70 [&_h2]:pt-6 [&_h2]:first:mt-0 [&_h2]:first:border-t-0 [&_h2]:first:pt-0 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-ink [&_h2]:sm:text-2xl [&_h3]:mt-6 [&_h3]:mb-2 [&_h3]:text-lg [&_h3]:font-bold [&_h3]:text-ink [&_img]:my-5 [&_img]:rounded-2xl [&_li]:my-1.5 [&_ol]:my-3 [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:my-3 [&_ul]:list-disc [&_ul]:pl-5"
                  dangerouslySetInnerHTML={{
                    __html: htmlData?.processedHtml || post.contentHtml || "",
                  }}
                />
              )}

              {/* Topics / Tags Strip */}
              {post.topics.length > 0 && (
                <div className="mt-9 flex flex-wrap items-center gap-2 border-t border-border-soft pt-6">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-ink-muted uppercase">
                    <Tag className="size-3.5 text-brand" aria-hidden="true" />
                    <span>Topics:</span>
                  </span>
                  {post.topics.map((topic) => (
                    <span
                      key={topic}
                      className="rounded-full border border-border-soft bg-surface-page px-3 py-1 text-xs font-medium text-ink"
                    >
                      {topic}
                    </span>
                  ))}
                </div>
              )}

              {/* About the Author Card */}
              <div className="mt-6 rounded-2xl border border-border-soft bg-surface-page p-5 sm:p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  <span className="grid size-12 shrink-0 place-items-center rounded-full bg-surface-tint text-brand ring-1 ring-border-soft">
                    <User className="size-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold tracking-[0.12em] text-brand uppercase">
                      About the Author
                    </p>
                    <p className="mt-0.5 text-base font-bold text-ink">
                      {post.author.name}
                    </p>
                    <p className="text-xs font-semibold text-ink-muted">
                      {post.author.role}
                    </p>
                    <p className="mt-2 text-sm leading-6 text-ink-muted">
                      {post.author.bio}
                    </p>
                  </div>
                </div>
              </div>

              {/* Article Footer Actions */}
              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-border-soft pt-6">
                <Link
                  href="/blog/"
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
                <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                  Related Articles
                </h2>
                <p className="mt-1 text-sm text-ink-muted sm:text-base">
                  Continue exploring compatibility rules, star signs, and playful
                  name games.
                </p>
              </div>
              <Link
                href="/blog/"
                className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-border-soft bg-surface-card px-4 text-xs font-semibold text-brand transition hover:border-brand/40 hover:bg-surface-tint sm:text-sm"
              >
                <ArrowLeft className="size-3.5" aria-hidden="true" />
                <span>Back to Blogs</span>
              </Link>
            </div>

            <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {relatedPosts.map((item) => (
                <BlogCard key={item.slug} post={item} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
