"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

const FALLBACK_BLOG_IMAGE = "/images/blog/love-score-guide.jpg";

/** Normalizes relative/Windows/public-prefixed blog image URLs so they resolve cleanly from root. */
export function normalizeBlogImageUrl(src?: string | null): string {
  const trimmed = (src || "").trim().replace(/\\/g, "/");
  if (!trimmed) return FALLBACK_BLOG_IMAGE;
  if (trimmed.startsWith("public/")) return `/${trimmed.slice("public/".length)}`;
  if (trimmed.startsWith("/public/")) return `/${trimmed.slice("/public/".length)}`;
  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("data:") ||
    trimmed.startsWith("/")
  ) {
    return trimmed;
  }
  return `/${trimmed}`;
}

type BlogCoverImageProps = {
  src?: string | null;
  alt: string;
  priority?: boolean;
  loading?: "eager" | "lazy";
  sizes?: string;
  className?: string;
};

/** Renders a reliable unoptimized blog cover image with automatic fallback if the file is missing. */
export function BlogCoverImage({
  src,
  alt,
  priority = false,
  loading,
  sizes,
  className = "object-contain",
}: BlogCoverImageProps) {
  const resolved = normalizeBlogImageUrl(src);
  const [imgSrc, setImgSrc] = useState(resolved);

  useEffect(() => {
    setImgSrc(resolved);
  }, [resolved]);

  return (
    <Image
      src={imgSrc}
      alt={alt}
      fill
      unoptimized
      priority={priority}
      loading={priority ? undefined : loading}
      sizes={sizes}
      onError={() => {
        if (imgSrc !== FALLBACK_BLOG_IMAGE) {
          setImgSrc(FALLBACK_BLOG_IMAGE);
        }
      }}
      className={className}
    />
  );
}
