import { ArrowRight, Calendar, Clock, User } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { CmsBlogPost } from "@/lib/cms";

/** Reusable editorial article card with 16:9 cover image, category badge, author, and Read More link. */
export function BlogCard({ post }: { post: CmsBlogPost }) {
  const isCustomUpload =
    post.image.src.startsWith("http") || post.image.src.startsWith("/uploads/");

  return (
    <article className="group flex min-w-0 flex-col overflow-hidden rounded-[24px] border border-border-soft bg-surface-card shadow-card transition duration-200 hover:-translate-y-0.5 hover:shadow-calculator">
      <Link
        href={`/blog/category/${post.slug}/`}
        className="relative block aspect-[16/9] w-full overflow-hidden border-b border-border-soft bg-surface-tint"
      >
        <Image
          src={post.image.src}
          alt={post.image.alt}
          fill
          unoptimized={isCustomUpload}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover transition duration-300 group-hover:scale-[1.03]"
        />
        <span className="absolute left-3.5 top-3.5 rounded-full border border-border-badge bg-white/95 px-3 py-1 text-xs font-bold text-brand shadow-xs backdrop-blur-xs">
          {post.category}
        </span>
      </Link>

      <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
        <div>
          <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-ink-muted">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="size-3.5 text-brand" aria-hidden="true" />
              {post.publishedAt}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="size-3.5 text-brand" aria-hidden="true" />
              {post.readTime}
            </span>
          </div>

          <h3 className="mt-3 text-lg font-bold leading-snug text-ink sm:text-xl">
            <Link
              href={`/blog/category/${post.slug}/`}
              className="transition hover:text-brand"
            >
              {post.title}
            </Link>
          </h3>

          <p className="mt-2 line-clamp-3 text-sm leading-6 text-ink-muted">
            {post.excerpt}
          </p>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-border-soft pt-4 text-xs sm:text-sm">
          <div className="flex min-w-0 items-center gap-2">
            <span className="grid size-7 shrink-0 place-items-center rounded-full bg-surface-tint text-brand ring-1 ring-border-soft">
              <User className="size-3.5" aria-hidden="true" />
            </span>
            <span className="truncate font-semibold text-ink">
              {post.author.name}
            </span>
          </div>

          <Link
            href={`/blog/category/${post.slug}/`}
            className="inline-flex shrink-0 items-center gap-1 font-semibold text-brand transition hover:text-brand-hover"
          >
            <span>Read More</span>
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
