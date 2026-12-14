"use client";

import {
  ArrowRight,
  BookOpen,
  Calendar,
  Clock,
  Search,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { BLOG_CATEGORIES, BLOG_POSTS, type BlogCategory } from "@/data/blog";
import { CONTAINER_CLASS, PRIMARY_BUTTON_CLASS } from "@/data/content";

type FilterOption = "All" | BlogCategory;

const CATEGORY_LABELS: Record<BlogCategory, string> = {
  "Name Games": "Name Match",
  "Zodiac Guides": "Star Signs",
  "Love Tips": "Date Ideas",
};

/** Blog hero with search/category filtering plus featured & grid article listing. */
export function BlogExplorerClient() {
  const [selectedCategory, setSelectedCategory] = useState<FilterOption>("All");
  const [query, setQuery] = useState("");

  const normalizedQuery = query.trim().toLowerCase();

  const filteredPosts = BLOG_POSTS.filter((post) => {
    const matchesCategory =
      selectedCategory === "All" || post.category === selectedCategory;
    const matchesQuery =
      !normalizedQuery ||
      post.title.toLowerCase().includes(normalizedQuery) ||
      post.excerpt.toLowerCase().includes(normalizedQuery) ||
      post.category.toLowerCase().includes(normalizedQuery);
    return matchesCategory && matchesQuery;
  });

  const showFeaturedSpotlight =
    selectedCategory === "All" &&
    !normalizedQuery &&
    filteredPosts.some((p) => p.featured);

  const featuredPost = showFeaturedSpotlight
    ? filteredPosts.find((p) => p.featured)
    : undefined;
  const gridPosts = featuredPost
    ? filteredPosts.filter((p) => p.slug !== featuredPost.slug)
    : filteredPosts;

  return (
    <>
      {/* Hero & Filters */}
      <section className="overflow-hidden border-b border-border-hero bg-[radial-gradient(ellipse_at_85%_20%,#f9dce7,transparent_58%),linear-gradient(125deg,#fff8f7,#fff0f4)] py-12 sm:py-16 lg:py-20">
        <div className={CONTAINER_CLASS}>
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-border-badge bg-white/85 px-4 py-1.5 text-xs font-bold tracking-[0.06em] text-brand uppercase shadow-sm">
              <BookOpen className="size-3.5 shrink-0" aria-hidden="true" />
              <span>Learning Center &amp; Blog</span>
            </span>

            <h1 className="mt-5 text-3xl font-extrabold leading-tight tracking-[-0.03em] text-ink sm:text-5xl">
              LoveCalculator{" "}
              <em className="font-semibold italic text-brand-accent">
                Playbook &amp; Stories
              </em>
            </h1>

            <p className="mx-auto mt-4 max-w-[56ch] text-base leading-relaxed text-ink-muted sm:text-[1.0625rem]">
              Lighthearted reads on nostalgic schoolyard games, name-matching
              fun, sign chemistry, and date-night sparks kept clean, quick, and
              ad-free.
            </p>

            {/* Search Input */}
            <div className="mx-auto mt-7 max-w-xl">
              <label className="relative block">
                <span className="sr-only">Search blog articles</span>
                <Search
                  className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-ink-muted"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search name games, match tips, zodiac notes..."
                  className="block w-full rounded-full border border-border-soft bg-surface-card py-3.5 pl-11 pr-5 text-sm text-ink shadow-sm placeholder:text-ink-placeholder transition focus:border-brand focus:outline-none sm:text-base"
                />
              </label>
            </div>

            {/* Category Pills */}
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
              {(["All", ...BLOG_CATEGORIES] as const).map((category) => {
                const active = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setSelectedCategory(category)}
                    aria-pressed={active}
                    className={`min-h-10 rounded-full px-4 text-xs font-semibold transition sm:text-sm ${
                      active
                        ? "bg-brand text-white shadow-sm"
                        : "border border-border-soft bg-surface-card text-ink hover:border-brand/40 hover:bg-surface-tint"
                    }`}
                  >
                    {category === "All"
                      ? "All Posts"
                      : CATEGORY_LABELS[category]}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Main Article Listing */}
      <section className="bg-surface-page py-12 sm:py-16">
        <div className={CONTAINER_CLASS}>
          {featuredPost && (
            <article className="mb-10 overflow-hidden rounded-[28px] border border-border-soft bg-surface-card shadow-calculator">
              <div className="grid lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
                <div className="flex flex-col justify-between p-6 sm:p-9">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold">
                      <span className="inline-flex items-center gap-1 rounded-full bg-brand px-3 py-1 text-white">
                        <Sparkles className="size-3" aria-hidden="true" />
                        <span>Featured</span>
                      </span>
                      <span className="rounded-full bg-surface-pill px-3 py-1 text-brand">
                        {featuredPost.category}
                      </span>
                      <span className="inline-flex items-center gap-1 text-ink-muted">
                        <Clock className="size-3.5" aria-hidden="true" />
                        {featuredPost.readTime}
                      </span>
                    </div>

                    <h2 className="mt-4 text-2xl font-bold leading-snug tracking-tight text-ink sm:text-3xl">
                      <Link
                        href={`/blog/${featuredPost.slug}`}
                        className="transition hover:text-brand"
                      >
                        {featuredPost.title}
                      </Link>
                    </h2>

                    <p className="mt-3 text-sm leading-7 text-ink-muted sm:text-base">
                      {featuredPost.excerpt}
                    </p>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-border-soft pt-5">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted sm:text-sm">
                      <Calendar
                        className="size-3.5 text-brand"
                        aria-hidden="true"
                      />
                      {featuredPost.publishedAt}
                    </span>

                    <Link
                      href={`/blog/${featuredPost.slug}`}
                      className={`${PRIMARY_BUTTON_CLASS} px-6 text-sm`}
                    >
                      <span>Read Full Guide</span>
                      <ArrowRight className="size-4" aria-hidden="true" />
                    </Link>
                  </div>
                </div>

                <div className="flex flex-col justify-center border-t border-border-soft bg-surface-tint p-6 sm:p-9 lg:border-l lg:border-t-0">
                  <p className="text-xs font-bold tracking-[0.08em] text-brand uppercase">
                    Inside This Guide
                  </p>
                  <ul className="mt-4 space-y-3">
                    {featuredPost.highlights.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 rounded-2xl border border-border-soft bg-surface-card p-3.5 text-xs leading-relaxed text-ink sm:text-sm"
                      >
                        <span
                          className="mt-1 size-2 shrink-0 rounded-full bg-brand"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </article>
          )}

          {gridPosts.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {gridPosts.map((post) => (
                <article
                  key={post.slug}
                  className="flex min-w-0 flex-col justify-between rounded-[24px] border border-border-soft bg-surface-card p-6 shadow-card transition hover:-translate-y-0.5"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
                      <span className="rounded-full bg-surface-pill px-3 py-1 text-brand">
                        {post.category}
                      </span>
                      <span className="inline-flex items-center gap-1 text-ink-muted">
                        <Clock className="size-3.5" aria-hidden="true" />
                        {post.readTime}
                      </span>
                    </div>

                    <h2 className="mt-4 text-xl font-bold leading-snug text-ink">
                      <Link
                        href={`/blog/${post.slug}`}
                        className="transition hover:text-brand"
                      >
                        {post.title}
                      </Link>
                    </h2>

                    <p className="mt-2.5 text-sm leading-6 text-ink-muted">
                      {post.excerpt}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center justify-between gap-3 border-t border-border-soft pt-4 text-xs sm:text-sm">
                    <span className="text-ink-muted">{post.publishedAt}</span>
                    <Link
                      href={`/blog/${post.slug}`}
                      className="inline-flex items-center gap-1 font-semibold text-brand transition hover:text-brand-hover"
                    >
                      <span>Read More</span>
                      <ArrowRight className="size-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            !featuredPost && (
              <div className="mx-auto max-w-md rounded-3xl border border-border-soft bg-surface-card p-8 text-center shadow-card">
                <p className="text-lg font-bold text-ink">
                  No matching articles found
                </p>
                <p className="mt-2 text-sm text-ink-muted">
                  Try clearing your search or switching back to all blog
                  categories.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory("All");
                    setQuery("");
                  }}
                  className={`${PRIMARY_BUTTON_CLASS} mt-5 px-6 text-sm`}
                >
                  Reset Filters
                </button>
              </div>
            )
          )}
        </div>
      </section>
    </>
  );
}
