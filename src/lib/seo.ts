import type { Metadata } from "next";
import type { BlogPost } from "@/data/blog";
import {
  decodeHtmlEntities,
  normalizeSectionsForDisplay,
} from "@/lib/markdown";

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

/** Ensures explicit canonical URLs always use the preferred HTTPS non-WWW origin and trailing-slash convention. */
export function normalizeCanonicalUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return "";
  if (trimmed.startsWith("/")) {
    return normalizeCanonicalPath(trimmed);
  }
  const upgraded = trimmed
    .replace(/^http:\/\//i, "https://")
    .replace(/^https:\/\/www\./i, "https://");
  try {
    const parsed = new URL(upgraded);
    const siteHost = new URL(SITE_URL).hostname;
    const host = parsed.hostname.replace(/^www\./i, "").toLowerCase();
    if (host === siteHost.toLowerCase()) {
      const hasFileExt = /\.[a-z0-9]+$/i.test(parsed.pathname);
      const normPath = hasFileExt
        ? parsed.pathname
        : normalizeCanonicalPath(parsed.pathname);
      return `${SITE_URL}${normPath}`;
    }
    return parsed.toString();
  } catch {
    return upgraded;
  }
}

/** Identifies blog listing, root, or category archive paths that must never be used as individual article canonicals. */
export function isBlogCategoryOrArchivePath(rawPathOrUrl: string): boolean {
  const trimmed = (rawPathOrUrl || "").trim();
  if (!trimmed) return false;
  let pathname = trimmed;
  if (!trimmed.startsWith("/")) {
    try {
      const parsed = new URL(
        trimmed
          .replace(/^http:\/\//i, "https://")
          .replace(/^https:\/\/www\./i, "https://"),
      );
      const siteHost = new URL(SITE_URL).hostname.toLowerCase();
      const host = parsed.hostname.replace(/^www\./i, "").toLowerCase();
      if (host !== siteHost) return false;
      pathname = parsed.pathname;
    } catch {
      return false;
    }
  }
  const clean = normalizeCanonicalPath(pathname.split(/[?#]/)[0] || "/").toLowerCase();
  if (
    clean === "/" ||
    clean === "/blog/" ||
    clean === "/blog/category/" ||
    clean === "/category/blog/" ||
    clean === "/category/"
  ) {
    return true;
  }
  if (/^\/category\/[^/]+\/$/.test(clean)) {
    return true;
  }
  if (/^\/blog\/tag\//.test(clean) || /^\/blog\/page\//.test(clean)) {
    return true;
  }
  return false;
}

/** Resolves an individual blog article's canonical URL, rejecting category/archive URLs cleanly. */
export function resolveBlogCanonicalUrl(
  slug: string,
  canonicalOverride?: string | null,
): string {
  const cleanSlug = (slug || "").trim().replace(/^\/+|\/+$/g, "");
  const ownUrl = `${SITE_URL}${normalizeCanonicalPath(`/blog/category/${cleanSlug}`)}`;
  if (!cleanSlug) return `${SITE_URL}/blog/`;

  const raw = (canonicalOverride || "").trim();
  if (!raw) return ownUrl;

  const normalized = normalizeCanonicalUrl(raw);
  if (!normalized) return ownUrl;

  if (normalized.startsWith("/")) {
    if (isBlogCategoryOrArchivePath(normalized)) return ownUrl;
    if (/^\/category\/blog\/[^/]+\/$/i.test(normalized)) {
      const legacySlug = normalized.replace(/^\/category\/blog\/|\/$/gi, "");
      return `${SITE_URL}${normalizeCanonicalPath(`/blog/category/${legacySlug || cleanSlug}`)}`;
    }
    if (/^\/blog\/category\/[^/]+\/$/i.test(normalized)) {
      return `${SITE_URL}${normalized}`;
    }
    return ownUrl;
  }

  try {
    const parsed = new URL(normalized);
    const siteHost = new URL(SITE_URL).hostname.toLowerCase();
    const host = parsed.hostname.replace(/^www\./i, "").toLowerCase();
    if (host === siteHost) {
      if (isBlogCategoryOrArchivePath(parsed.pathname)) return ownUrl;
      const normPath = normalizeCanonicalPath(parsed.pathname);
      if (/^\/category\/blog\/[^/]+\/$/i.test(normPath)) {
        const legacySlug = normPath.replace(/^\/category\/blog\/|\/$/gi, "");
        return `${SITE_URL}${normalizeCanonicalPath(`/blog/category/${legacySlug || cleanSlug}`)}`;
      }
      if (/^\/blog\/category\/[^/]+\/$/i.test(normPath)) {
        return `${SITE_URL}${normPath}`;
      }
      return ownUrl;
    }
    return parsed.protocol === "https:" || parsed.protocol === "http:"
      ? parsed.toString()
      : ownUrl;
  } catch {
    return ownUrl;
  }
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

export type BlogPostingJsonLdInput = Omit<BlogPost, "category"> & {
  category: string;
  isoPublishedAt?: string;
  isoUpdatedAt?: string;
  seo?: {
    seoTitle?: string;
    seoDescription?: string;
    canonicalUrl?: string;
    socialImage?: string;
    schemaType?: string;
    schemaCustom?: string;
  };
  contentHtml?: string;
};

function toSafeIsoDate(raw: string | undefined, fallbackRaw: string): string {
  const candidate = raw || fallbackRaw;
  const parsed = new Date(candidate);
  return Number.isNaN(parsed.getTime())
    ? new Date().toISOString()
    : parsed.toISOString();
}

export function buildBlogPostingJsonLd(
  post: BlogPostingJsonLdInput,
  schemaArticleType: "BlogPosting" | "Article" | "NewsArticle" | "TechArticle" = "BlogPosting",
) {
  const rawImg = post.seo?.socialImage || post.image.src || DEFAULT_OG_IMAGE;
  const imageUrl = rawImg.startsWith("http")
    ? rawImg
    : `${SITE_URL}${rawImg.startsWith("/") ? rawImg : `/${rawImg}`}`;
  const articleUrl = resolveBlogCanonicalUrl(
    post.slug,
    post.seo?.canonicalUrl,
  );
  return {
    "@context": "https://schema.org",
    "@type": schemaArticleType,
    url: articleUrl,
    headline: post.title,
    description: post.seo?.seoDescription || post.excerpt,
    image: [imageUrl],
    articleSection: post.category,
    datePublished: toSafeIsoDate(post.isoPublishedAt, post.publishedAt),
    dateModified: toSafeIsoDate(post.isoUpdatedAt, post.updatedAt),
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
      "@id": articleUrl,
    },
  };
}

function stripSchemaMarkupText(raw: string): string {
  return decodeHtmlEntities(
    (raw || "")
      .replace(/<[^>]+>/g, " ")
      .replace(/!\[[^\]]*\]\([^)]+\)/g, "")
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
      .replace(/\*{1,3}([^*]+)\*{1,3}/g, "$1")
      .replace(/`([^`]+)`/g, "$1"),
  )
    .replace(/\s+/g, " ")
    .trim();
}

export type FaqItemEntry = {
  question: string;
  answer: string;
};

/** Extracts visible FAQ question/answer pairs from an article's sections or HTML body. */
export function extractBlogFaqItems(post: BlogPostingJsonLdInput): FaqItemEntry[] {
  const items: FaqItemEntry[] = [];
  const seen = new Set<string>();

  const pushItem = (q: string, a: string) => {
    const cleanQ = stripSchemaMarkupText(q);
    const cleanA = stripSchemaMarkupText(a);
    if (cleanQ.length < 4 || cleanA.length < 4) return;
    const key = cleanQ.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    items.push({ question: cleanQ, answer: cleanA });
  };

  const normalized = normalizeSectionsForDisplay(post.sections || []);
  for (const sec of normalized) {
    const isFaqSection = /\bfaq\b|\bfrequently\s+asked/i.test(sec.heading || "");
    if (!isFaqSection) continue;

    if (sec.subsections && sec.subsections.length > 0) {
      for (const sub of sec.subsections) {
        const answerText = (sub.paragraphs || []).join(" ");
        pushItem(sub.title, answerText);
      }
    } else if (sec.paragraphs && sec.paragraphs.length > 0) {
      let pendingQuestion = "";
      for (const para of sec.paragraphs) {
        const lines = para
          .split("\n")
          .map((l) => l.trim())
          .filter(Boolean);
        for (const line of lines) {
          const cleanLine = stripSchemaMarkupText(line).replace(/^Q:\s*/i, "");
          if (cleanLine.endsWith("?") && cleanLine.length <= 180) {
            pendingQuestion = cleanLine;
          } else if (pendingQuestion) {
            pushItem(pendingQuestion, cleanLine.replace(/^A:\s*/i, ""));
            pendingQuestion = "";
          }
        }
      }
    }
  }

  if (items.length === 0 && post.contentHtml) {
    const rankMathMatches = post.contentHtml.matchAll(
      /<div[^>]*class=["'][^"']*rank-math-faq-item[^"']*["'][^>]*>([\s\S]*?)<\/div>\s*(?=<div[^>]*class=["'][^"']*rank-math-faq-item|<\/div>|$)/gi,
    );
    for (const m of rankMathMatches) {
      const qMatch = m[1].match(/<h[2-6][^>]*>([\s\S]*?)<\/h[2-6]>/i);
      const aMatch = m[1].match(
        /<(?:div|p)[^>]*class=["'][^"']*rank-math-faq-answer[^"']*["'][^>]*>([\s\S]*?)<\/(?:div|p)>/i,
      );
      if (qMatch && aMatch) {
        pushItem(qMatch[1], aMatch[1]);
      }
    }

    if (items.length === 0) {
      const faqSectionMatch = post.contentHtml.match(
        /<h2[^>]*>[^<]*(?:FAQ|Frequently Asked Questions)[^<]*<\/h2>([\s\S]*?)(?=<h2\b|$)/i,
      );
      if (faqSectionMatch) {
        const subMatches = faqSectionMatch[1].matchAll(
          /<h[34][^>]*>([\s\S]*?)<\/h[34]>\s*(?:<p[^>]*>([\s\S]*?)<\/p>)/gi,
        );
        for (const sm of subMatches) {
          pushItem(sm[1], sm[2]);
        }
      }
    }
  }

  return items;
}

/** Validates raw custom FAQPage mainEntity items to guarantee Google-valid Question + Answer structure. */
export function sanitizeFaqEntities(rawEntities: unknown): FaqItemEntry[] {
  if (!Array.isArray(rawEntities)) return [];
  const valid: FaqItemEntry[] = [];
  for (const entry of rawEntities) {
    if (!entry || typeof entry !== "object") continue;
    const obj = entry as Record<string, unknown>;
    const rawName = typeof obj.name === "string" ? obj.name : "";
    const acc =
      obj.acceptedAnswer && typeof obj.acceptedAnswer === "object"
        ? (obj.acceptedAnswer as Record<string, unknown>)
        : null;
    const rawText = acc && typeof acc.text === "string" ? acc.text : "";
    const question = stripSchemaMarkupText(rawName);
    const answer = stripSchemaMarkupText(rawText);
    if (question.length >= 3 && answer.length >= 3) {
      valid.push({ question, answer });
    }
  }
  return valid;
}

const VALID_ARTICLE_SCHEMA_TYPES = new Set([
  "BlogPosting",
  "Article",
  "NewsArticle",
  "TechArticle",
]);

function parseCustomSchemaNodes(raw: string | undefined): Array<Record<string, unknown>> {
  const trimmed = (raw || "")
    .trim()
    .replace(/^<script[^>]*type=["']application\/ld\+json["'][^>]*>/i, "")
    .replace(/<\/script>$/i, "")
    .trim();
  if (!trimmed) return [];
  try {
    const parsed = JSON.parse(trimmed);
    const list = Array.isArray(parsed) ? parsed : [parsed];
    const expanded: Array<Record<string, unknown>> = [];
    for (const item of list) {
      if (!item || typeof item !== "object" || Array.isArray(item)) continue;
      const rec = item as Record<string, unknown>;
      if (Array.isArray(rec["@graph"])) {
        for (const node of rec["@graph"]) {
          if (node && typeof node === "object" && !Array.isArray(node)) {
            expanded.push({
              "@context": "https://schema.org",
              ...(node as Record<string, unknown>),
            });
          }
        }
      } else {
        expanded.push(rec);
      }
    }
    return expanded;
  } catch {
    return [];
  }
}

/**
 * Builds complete, valid JSON-LD schemas for an individual blog article:
 * - Always emits BreadcrumbList + BlogPosting (default) using the article's canonical URL
 * - Emits FAQPage ONLY when actual FAQ content is present on the article, with validated Question/acceptedAnswer structure
 */
export function resolveBlogJsonLdSchemas(
  post: BlogPostingJsonLdInput,
): Array<Record<string, unknown>> {
  const articleCanonicalUrl = resolveBlogCanonicalUrl(
    post.slug,
    post.seo?.canonicalUrl,
  );
  let articlePath = normalizeCanonicalPath(`/blog/category/${post.slug}`);
  try {
    const parsed = new URL(articleCanonicalUrl);
    if (
      parsed.hostname.replace(/^www\./i, "").toLowerCase() ===
      new URL(SITE_URL).hostname.toLowerCase()
    ) {
      articlePath = normalizeCanonicalPath(parsed.pathname);
    }
  } catch {
    // Keep default article path
  }

  const requestedType = (post.seo?.schemaType || "BlogPosting").trim();
  const articleType = VALID_ARTICLE_SCHEMA_TYPES.has(requestedType)
    ? (requestedType as "BlogPosting" | "Article" | "NewsArticle" | "TechArticle")
    : "BlogPosting";

  const breadcrumbSchema = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Blog", path: "/blog/" },
    { name: post.title, path: articlePath },
  ]);

  const articleSchema = buildBlogPostingJsonLd(post, articleType);

  const visibleFaqs = extractBlogFaqItems(post);
  const customNodes = parseCustomSchemaNodes(post.seo?.schemaCustom);

  let customFaqItems: FaqItemEntry[] = [];
  const otherCustomSchemas: Array<Record<string, unknown>> = [];

  for (const node of customNodes) {
    const typeVal = node["@type"];
    const isFaqNode =
      typeVal === "FAQPage" ||
      (Array.isArray(typeVal) && typeVal.includes("FAQPage"));
    if (isFaqNode) {
      const sanitized = sanitizeFaqEntities(node.mainEntity);
      if (sanitized.length > 0 && customFaqItems.length === 0) {
        customFaqItems = sanitized;
      }
      continue;
    }
    otherCustomSchemas.push(node);
  }

  const hasActualFaqContent = visibleFaqs.length > 0;
  const faqSchema =
    hasActualFaqContent &&
    (customFaqItems.length > 0 || requestedType === "FAQPage" || visibleFaqs.length >= 2)
      ? buildFaqJsonLd(customFaqItems.length > 0 ? customFaqItems : visibleFaqs)
      : null;

  return [
    breadcrumbSchema,
    articleSchema,
    ...(faqSchema ? [faqSchema] : []),
    ...otherCustomSchemas,
  ];
}
