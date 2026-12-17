"use client";

import {
  ArrowRight,
  BookOpen,
  Calendar,
  ChevronRight,
  Clock,
  Home,
  Search,
  Sparkles,
  User,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { BlogCard } from "@/components/blog/BlogCard";
import { BLOG_CATEGORIES, BLOG_POSTS } from "@/data/blog";
import { CONTAINER_CLASS, PRIMARY_BUTTON_CLASS } from "@/data/content";
import type { CmsBlogPost } from "@/lib/cms";

type FilterOption = string;

const CATEGORY_LABELS: Record<string, string> = {
  "Name Games": "Name Games",
  "Zodiac Guides": "Zodiac Guides",
  "Love Tips": "Love & Date Tips",
};

/** Blog hero with search/category filtering plus featured image-split spotlight & grid article listing. */
export function BlogExplorerClient({
  posts = BLOG_POSTS,
  categories = BLOG_CATEGORIES,
}: {
  posts?: readonly CmsBlogPost[];
  categories?: readonly string[];
}) {
  const [selectedCategory, setSelectedCategory] = useState<FilterOption>("All");
  const [query, setQuery] = useState("");

  const normalizedQuery = query.trim().toLowerCase();

  const filteredPosts = posts.filter((post) => {
    const matchesCategory =
      selectedCategory === "All" || post.category === selectedCategory;
    const matchesQuery =
      !normalizedQuery ||
      post.title.toLowerCase().includes(normalizedQuery) ||
      post.excerpt.toLowerCase().includes(normalizedQuery) ||
      post.category.toLowerCase().includes(normalizedQuery) ||
      post.author.name.toLowerCase().includes(normalizedQuery) ||
      post.topics.some((topic) => topic.toLowerCase().includes(normalizedQuery));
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
      <section className="overflow-hidden border-b border-border-hero bg-[radial-gradient(ellipse_at_85%_20%,#f9dce7,transparent_58%),linear-gradient(125deg,#fff8f7,#fff0f4)] py-8">
        <div className={CONTAINER_CLASS}>
          <div className="mx-auto max-w-3xl text-center">
            <nav
              aria-label="Breadcrumb"
              className="inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-ink-muted sm:text-sm"
            >
              <Link
                href="/"
                className="inline-flex items-center gap-1 hover:text-brand"
              >
                <Home className="size-3.5 text-brand" aria-hidden="true" />
                <span>Home</span>
              </Link>
              <ChevronRight className="size-3.5 shrink-0" aria-hidden="true" />
              <span className="text-ink">Blog</span>
            </nav>

            <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-[-0.03em] text-ink sm:text-5xl">
              LoveCalculator{" "}
              <em className="font-semibold italic text-brand-accent">
                Blog &amp; Practical Guides
              </em>
            </h1>

            <p className="mx-auto mt-4 max-w-[56ch] text-base leading-relaxed text-ink-muted sm:text-[1.0625rem]">
              Explore friendly guides, clear explanations, and playful examples
              covering name compatibility, classic FLAMES rules, zodiac
              elements, and date-night ideas.
            </p>

            {/* Search Pill with Count Badge */}
            <div className="mx-auto mt-7 max-w-xl">
              <div className="relative flex items-center rounded-full border border-border-soft bg-surface-card p-1.5 shadow-sm transition focus-within:border-brand">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand text-white">
                  <Search className="size-4" aria-hidden="true" />
                </span>
                <label className="min-w-0 flex-1">
                  <span className="sr-only">Search blog articles</span>
                  <input
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search guides by title, topic, or author..."
                    className="block w-full bg-transparent px-3.5 py-2 text-sm text-ink placeholder:text-ink-placeholder focus:outline-none sm:text-base"
                  />
                </label>
                <span className="mr-1 shrink-0 rounded-full bg-surface-tint px-3 py-1 text-xs font-bold text-brand">
                  {filteredPosts.length}{" "}
                  {filteredPosts.length === 1 ? "Guide" : "Guides"}
                </span>
              </div>
            </div>

            {/* Topic Label & Category Pills */}
            <div className="mt-6">
              <p className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-[0.12em] text-ink-muted uppercase">
                <BookOpen className="size-3.5 text-brand" aria-hidden="true" />
                <span>Browse by Topic</span>
              </p>

              <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                {["All", ...categories].map((category) => {
                  const active = selectedCategory === category;
                  const count =
                    category === "All"
                      ? posts.length
                      : posts.filter((p) => p.category === category).length;

                  return (
                    <button
                      key={category}
                      type="button"
                      onClick={() => setSelectedCategory(category)}
                      aria-pressed={active}
                      className={`inline-flex min-h-10 items-center gap-2 rounded-full px-4 text-xs font-semibold transition sm:text-sm ${
                        active
                          ? "bg-brand text-white shadow-sm"
                          : "border border-border-soft bg-surface-card text-ink hover:border-brand/40 hover:bg-surface-tint"
                      }`}
                    >
                      <span>
                        {category === "All"
                          ? "All"
                          : CATEGORY_LABELS[category] || category}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                          active
                            ? "bg-white/20 text-white"
                            : "bg-surface-tint text-brand"
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Article Listing */}
      <section className="bg-surface-page py-12 sm:py-16">
        <div className={CONTAINER_CLASS}>
          {featuredPost && (
            <article className="group mb-12 overflow-hidden rounded-[28px] border border-border-soft bg-surface-card shadow-calculator">
              <div className="grid lg:grid-cols-[minmax(0,1.02fr)_minmax(0,0.98fr)] lg:items-stretch">
                {/* Left Cover Image */}
                <Link
                  href={`/blog/category/${featuredPost.slug}/`}
                  className="relative block aspect-[16/9] w-full overflow-hidden border-b border-border-soft bg-surface-tint lg:aspect-auto lg:min-h-[300px] lg:border-b-0 lg:border-r"
                >
                  <Image
                    src={featuredPost.image.src}
                    alt={featuredPost.image.alt}
                    fill
                    unoptimized={
                      featuredPost.image.src.startsWith("http") ||
                      featuredPost.image.src.startsWith("/uploads/")
                    }
                    priority
                    sizes="(max-width: 1024px) 100vw, 52vw"
                    className="object-cover transition duration-300 group-hover:scale-[1.02]"
                  />
                  <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-brand px-3.5 py-1 text-xs font-bold text-white shadow-sm">
                    <Sparkles className="size-3.5" aria-hidden="true" />
                    <span>Featured Article</span>
                  </span>
                </Link>

                {/* Right Content */}
                <div className="flex flex-col justify-between p-6 sm:p-9">
                  <div>
                    <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-ink-muted">
                      <span className="rounded-full bg-surface-pill px-3 py-1 text-brand">
                        {featuredPost.category}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar
                          className="size-3.5 text-brand"
                          aria-hidden="true"
                        />
                        {featuredPost.publishedAt}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Clock
                          className="size-3.5 text-brand"
                          aria-hidden="true"
                        />
                        {featuredPost.readTime}
                      </span>
                    </div>

                    <h2 className="mt-4 text-2xl font-bold leading-snug tracking-tight text-ink sm:text-3xl">
                      <Link
                        href={`/blog/category/${featuredPost.slug}/`}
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
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-surface-tint text-brand ring-1 ring-border-soft">
                        <User className="size-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-ink">
                          {featuredPost.author.name}
                        </p>
                        <p className="truncate text-xs text-ink-muted">
                          {featuredPost.author.role}
                        </p>
                      </div>
                    </div>

                    <Link
                      href={`/blog/category/${featuredPost.slug}/`}
                      className={`${PRIMARY_BUTTON_CLASS} px-6 text-sm`}
                    >
                      <span>Read More</span>
                      <ArrowRight className="size-4" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </div>
            </article>
          )}

          {/* Section Heading + Articles Grid */}
          {gridPosts.length > 0 ? (
            <div>
              <div className="mb-7 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                    Latest Articles &amp; Guides
                  </h2>
                  <p className="mt-1 text-sm text-ink-muted sm:text-base">
                    Explore more guides on name compatibility, zodiac elements,
                    and fun relationship games.
                  </p>
                </div>
                <span className="text-xs font-semibold text-ink-muted sm:text-sm">
                  {gridPosts.length}{" "}
                  {gridPosts.length === 1 ? "article" : "articles"}
                </span>
              </div>

              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {gridPosts.map((post) => (
                  <BlogCard key={post.slug} post={post} />
                ))}
              </div>
            </div>
          ) : (
            !featuredPost && (
              <div className="mx-auto max-w-md rounded-3xl border border-border-soft bg-surface-card p-8 text-center shadow-card">
                <p className="text-lg font-bold text-ink">
                  No matching articles found
                </p>
                <p className="mt-2 text-sm text-ink-muted">
                  Try clearing your search or switching back to all topics.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setSelectedCategory("All");
                  }}
                  className={`${PRIMARY_BUTTON_CLASS} mt-5 px-6 text-sm`}
                >
                  Show All Articles
                </button>
              </div>
            )
          )}
        </div>
      </section>
    </>
  );
}
