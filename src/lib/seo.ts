import type { Metadata } from "next";
import type { BlogPost } from "@/data/blog";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://lovecalculatorname.com.co"
)
  .trim()
  .replace(/^http:\/\//i, "https://")
  .replace(/^https:\/\/www\./i, "https://")
  .replace(/\/$/, "");

export const SITE_NAME = "LoveCalculator";
export const CONTACT_EMAIL = "hello@lovecalculatorname.com.co";
export const DEFAULT_OG_IMAGE = "/images/blog/love-score-guide.jpg";

/** Normalizes site routes to canonical trailing-slash paths (matching `trailingSlash: true`). */
export function normalizeCanonicalPath(path: string): string {
  const trimmed = path.trim();
  if (!trimmed || trimmed === "/") return "/";
  const withLeading = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return withLeading.endsWith("/") ? withLeading : `${withLeading}/`;
}

/** Ensures explicit canonical URLs always use the preferred HTTPS non-WWW origin. */
export function normalizeCanonicalUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return "";
  if (trimmed.startsWith("/")) {
    return normalizeCanonicalPath(trimmed);
  }
  return trimmed
    .replace(/^http:\/\//i, "https://")
    .replace(/^https:\/\/www\./i, "https://");
}

type PageMetadataInput = {
  title: string;
  description: string;
  path: string;
  keywords?: string[];
  noIndex?: boolean;
  noFollow?: boolean;
  type?: "website" | "article";
  ogImage?: string;
  ogTitle?: string;
  ogDescription?: string;
  twitterTitle?: string;
  twitterDescription?: string;
  twitterImage?: string;
  canonicalOverride?: string;
  siteNameOverride?: string;
  publishedTime?: string;
  modifiedTime?: string;
  authorName?: string;
};

/** Builds consistent Next.js Metadata with explicit canonical, robots, Open Graph, and Twitter tags. */
export function buildPageMetadata({
  title,
  description,
  path,
  keywords,
  noIndex = false,
  noFollow = false,
  type = "website",
  ogImage = DEFAULT_OG_IMAGE,
  ogTitle,
  ogDescription,
  twitterTitle,
  twitterDescription,
  twitterImage,
  canonicalOverride,
  siteNameOverride,
  publishedTime,
  modifiedTime,
  authorName,
}: PageMetadataInput): Metadata {
  const canonicalPath = canonicalOverride
    ? normalizeCanonicalUrl(canonicalOverride)
    : normalizeCanonicalPath(path);
  const resolvedOgTitle = ogTitle || title;
  const resolvedOgDesc = ogDescription || description;
  const resolvedTwTitle = twitterTitle || resolvedOgTitle;
  const resolvedTwDesc = twitterDescription || resolvedOgDesc;
  const resolvedTwImg = twitterImage || ogImage;
  const resolvedSiteName = siteNameOverride || SITE_NAME;

  return {
    title,
    description,
    ...(keywords ? { keywords } : {}),
    alternates: {
      canonical: canonicalPath,
    },
    robots: {
      index: !noIndex,
      follow: !noFollow,
      googleBot: {
        index: !noIndex,
        follow: !noFollow,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
    openGraph: {
      title: resolvedOgTitle,
      description: resolvedOgDesc,
      url: canonicalPath,
      siteName: resolvedSiteName,
      locale: "en_US",
      type,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 675,
          alt: resolvedOgTitle,
        },
      ],
      ...(type === "article"
        ? {
            publishedTime,
            modifiedTime,
            authors: authorName ? [authorName] : undefined,
          }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: resolvedTwTitle,
      description: resolvedTwDesc,
      images: [resolvedTwImg],
    },
  };
}

export function buildOrganizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    url: SITE_URL,
    logo: `${SITE_URL}/favicon.png`,
    email: CONTACT_EMAIL,
  };
}

export function buildWebSiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: SITE_URL,
  };
}

export function buildWebApplicationJsonLd({
  name,
  description,
  path,
}: {
  name: string;
  description: string;
  path: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name,
    description,
    url: `${SITE_URL}${normalizeCanonicalPath(path)}`,
    applicationCategory: "EntertainmentApplication",
    operatingSystem: "Any",
    browserRequirements: "Requires JavaScript",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
  };
}

export function buildBreadcrumbJsonLd(
  items: ReadonlyArray<{ name: string; path: string }>,
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: `${SITE_URL}${normalizeCanonicalPath(item.path)}`,
    })),
  };
}

export function buildFaqJsonLd(
  items: ReadonlyArray<{ question: string; answer: string }>,
) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map(({ question, answer }) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: {
        "@type": "Answer",
        text: answer,
      },
    })),
  };
}

export function buildBlogPostingJsonLd(
  post: Omit<BlogPost, "category"> & { category: string },
) {
  const imageUrl = post.image.src.startsWith("http")
    ? post.image.src
    : `${SITE_URL}${post.image.src}`;
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    image: [imageUrl],
    datePublished: new Date(post.publishedAt).toISOString(),
    dateModified: new Date(post.updatedAt).toISOString(),
    author: {
      "@type": "Person",
      name: post.author.name,
      jobTitle: post.author.role,
    },
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/favicon.png`,
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${SITE_URL}${normalizeCanonicalPath(`/blog/category/${post.slug}`)}`,
    },
  };
}
