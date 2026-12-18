import type { RowDataPacket } from "mysql2/promise";
import type { Metadata } from "next";
import {
  BLOG_CATEGORIES,
  BLOG_POSTS,
  type BlogArticleSection,
  type BlogPost,
} from "@/data/blog";
import {
  DEFAULT_OG_IMAGE,
  SITE_NAME,
  SITE_URL,
  buildPageMetadata,
} from "@/lib/seo";
import { nextQueryRows } from "@/lib/serverDb";

const CMS_CACHE_TTL_MS = 120_000;
const globalForCmsCache = globalThis as unknown as {
  __lcCmsCache?: Map<string, { expiresAt: number; value: unknown }>;
};

function getCmsCacheMap() {
  if (!globalForCmsCache.__lcCmsCache) {
    globalForCmsCache.__lcCmsCache = new Map();
  }
  return globalForCmsCache.__lcCmsCache;
}

/** Clears the in-memory CMS MySQL read cache after admin updates. */
export function clearCmsCache(): void {
  globalForCmsCache.__lcCmsCache?.clear();
}

async function withCmsCache<T>(
  key: string,
  loader: () => Promise<T>,
  ttlMs = CMS_CACHE_TTL_MS,
): Promise<T> {
  const cache = getCmsCacheMap();
  const now = Date.now();
  const hit = cache.get(key);
  if (hit && hit.expiresAt > now) {
    return hit.value as T;
  }
  const value = await loader();
  cache.set(key, { expiresAt: now + ttlMs, value });
  return value;
}

export type CmsBlogPost = Omit<BlogPost, "category"> & {
  category: string;
  imageCaption?: string;
  authorInitials?: string;
  contentHtml?: string;
  isoPublishedAt?: string;
  isoUpdatedAt?: string;
  seo?: {
    seoTitle: string;
    seoDescription: string;
    focusKeyword?: string;
    metaKeywords?: string;
    canonicalUrl?: string;
    ogTitle?: string;
    ogDescription?: string;
    socialImage?: string;
    robotsIndex: boolean;
    robotsFollow: boolean;
    schemaType?: string;
    schemaCustom?: string;
  };
};

export type CmsGlobalSeo = {
  siteName: string;
  titleTemplate: string;
  defaultSeoTitle: string;
  defaultMetaDescription: string;
  defaultOgImage: string;
  websiteLogo: string;
  favicon: string;
  defaultRobotsIndex: boolean;
  defaultRobotsFollow: boolean;
  canonicalBaseUrl: string;
  contactEmail: string;
  twitterHandle: string;
  twitterCard: string;
  googleVerification: string;
  ga4MeasurementId: string;
  organizationSchemaJson: string | null;
  websiteSchemaJson: string | null;
  robotsTxtExtra: string;
  sitemapIncludeBlogs: boolean;
  sitemapIncludePages: boolean;
};

export type CmsPageContent = {
  heroBadge?: string;
  heroHeading?: string;
  heroSubheading?: string;
  ctaHeading?: string;
  ctaDescription?: string;
  ctaButtonLabel?: string;
  ctaButtonHref?: string;
  heroImage?: string;
  heroImageAlt?: string;
  sections?: Array<{ key: string; heading: string; body: string }>;
};

export type CmsPageSeoRow = {
  page_key: string;
  route_path: string;
  seo_title: string;
  meta_description: string;
  focus_keyword: string | null;
  secondary_keywords: string[];
  canonical_url: string | null;
  robots_index: boolean;
  robots_follow: boolean;
  og_title: string | null;
  og_description: string | null;
  og_image: string | null;
  twitter_title: string | null;
  twitter_description: string | null;
  twitter_image: string | null;
  structured_data_json: string | null;
  include_in_sitemap: boolean;
  sitemap_priority: number;
  sitemap_changefreq: string;
};

function formatDisplayDate(raw: unknown): string {
  if (!raw) return "Dec 12, 2026";
  const d = new Date(String(raw));
  if (Number.isNaN(d.getTime())) return String(raw);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
}

function parseJsonSafe<T>(raw: unknown, fallback: T): T {
  if (typeof raw !== "string" || !raw.trim()) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function mapDbRowToCmsBlogPost(
  row: RowDataPacket,
  tags: string[],
): CmsBlogPost {
  const highlights = parseJsonSafe<string[]>(row.highlights_json, []);
  const sections = parseJsonSafe<BlogArticleSection[]>(row.sections_json, []);
  const pubDate = row.published_at || row.created_at;
  const updDate = row.updated_at || pubDate;

  return {
    slug: String(row.slug),
    title: String(row.title),
    excerpt: String(row.excerpt || ""),
    category: String(row.category_name || "Compatibility Guides"),
    publishedAt: formatDisplayDate(pubDate),
    updatedAt: formatDisplayDate(updDate),
    isoPublishedAt: pubDate ? new Date(String(pubDate)).toISOString() : undefined,
    isoUpdatedAt: updDate ? new Date(String(updDate)).toISOString() : undefined,
    readTime: String(row.read_time || "4 min read"),
    author: {
      name: String(row.author_name || "LoveCalculator Editorial"),
      role: String(row.author_role || "Editorial Contributor"),
      bio: String(
        row.author_bio ||
          "Editorial contributor covering name compatibility, classic FLAMES games, and astrology guides at LoveCalculator.",
      ),
    },
    image: {
      src: String(row.featured_image || DEFAULT_OG_IMAGE),
      alt: String(row.featured_image_alt || row.title),
    },
    imageCaption: row.image_caption ? String(row.image_caption) : undefined,
    authorInitials: row.author_initials
      ? String(row.author_initials)
      : undefined,
    topics: tags,
    featured: Boolean(row.is_featured),
    highlights,
    sections,
    contentHtml: String(row.content_html || ""),
    seo: {
      seoTitle: String(row.seo_title || `${row.title} | LoveCalculator Blog`),
      seoDescription: String(row.seo_description || row.excerpt || ""),
      focusKeyword: row.focus_keyword ? String(row.focus_keyword) : undefined,
      metaKeywords: row.meta_keywords ? String(row.meta_keywords) : undefined,
      canonicalUrl: row.canonical_url ? String(row.canonical_url) : undefined,
      ogTitle: row.og_title ? String(row.og_title) : undefined,
      ogDescription: row.og_description ? String(row.og_description) : undefined,
      socialImage: row.social_image ? String(row.social_image) : undefined,
      robotsIndex: row.robots_index !== 0,
      robotsFollow: row.robots_follow !== 0,
      schemaType: row.schema_type ? String(row.schema_type) : undefined,
      schemaCustom: row.schema_custom_json
        ? String(row.schema_custom_json)
        : undefined,
    },
  };
}

async function getTagsByBlogIds(blogIds: number[]): Promise<Map<number, string[]>> {
  const map = new Map<number, string[]>();
  if (blogIds.length === 0) return map;
  const placeholders = blogIds.map(() => "?").join(",");
  const tagRows = await nextQueryRows<RowDataPacket[]>(
    `SELECT r.blog_id, t.name
     FROM cms_blog_tag_relations r
     INNER JOIN cms_blog_tags t ON t.id = r.tag_id
     WHERE r.blog_id IN (${placeholders})
     ORDER BY t.name ASC`,
    blogIds,
  );
  for (const row of tagRows) {
    const bid = Number(row.blog_id);
    const arr = map.get(bid) ?? [];
    arr.push(String(row.name));
    map.set(bid, arr);
  }
  return map;
}

export async function getPublishedBlogPosts(): Promise<CmsBlogPost[]> {
  try {
    return await withCmsCache("blogs:published", async () => {
      const rows = await nextQueryRows<RowDataPacket[]>(`
        SELECT b.*, c.name AS category_name
        FROM cms_blogs b
        LEFT JOIN cms_blog_categories c ON c.id = b.category_id
        WHERE (
          b.status = 'published'
          OR (b.status = 'scheduled' AND b.published_at IS NOT NULL AND b.published_at <= NOW())
        )
        ORDER BY b.is_featured DESC, COALESCE(b.published_at, b.created_at) DESC
      `);

      const tagsMap = await getTagsByBlogIds(rows.map((r) => Number(r.id)));
      return rows.map((row) =>
        mapDbRowToCmsBlogPost(row, tagsMap.get(Number(row.id)) ?? []),
      );
    });
  } catch {
    return BLOG_POSTS.map((post) => ({ ...post }));
  }
}

export async function getPublishedBlogPostBySlug(
  slug: string,
): Promise<CmsBlogPost | null> {
  try {
    return await withCmsCache(`blogs:slug:${slug}`, async () => {
      const rows = await nextQueryRows<RowDataPacket[]>(
        `SELECT b.*, c.name AS category_name
         FROM cms_blogs b
         LEFT JOIN cms_blog_categories c ON c.id = b.category_id
         WHERE b.slug = ?
           AND (
             b.status = 'published'
             OR (b.status = 'scheduled' AND b.published_at IS NOT NULL AND b.published_at <= NOW())
           )
         LIMIT 1`,
        [slug],
      );
      if (rows.length === 0) return null;
      const tagsMap = await getTagsByBlogIds([Number(rows[0].id)]);
      return mapDbRowToCmsBlogPost(
        rows[0],
        tagsMap.get(Number(rows[0].id)) ?? [],
      );
    });
  } catch {
    const fallback = BLOG_POSTS.find((p) => p.slug === slug);
    return fallback ? { ...fallback } : null;
  }
}

export async function getPublishedRelatedBlogPosts(
  currentSlug: string,
  limit = 3,
): Promise<CmsBlogPost[]> {
  const all = await getPublishedBlogPosts();
  return all.filter((p) => p.slug !== currentSlug).slice(0, limit);
}

export async function getBlogCategoryNames(): Promise<string[]> {
  try {
    return await withCmsCache("blogs:categories", async () => {
      const rows = await nextQueryRows<RowDataPacket[]>(
        `SELECT DISTINCT c.name
         FROM cms_blog_categories c
         INNER JOIN cms_blogs b ON b.category_id = c.id
         WHERE (
           b.status = 'published'
           OR (b.status = 'scheduled' AND b.published_at IS NOT NULL AND b.published_at <= NOW())
         )
         ORDER BY c.name ASC`,
      );
      if (rows.length > 0) {
        return rows.map((r) => String(r.name));
      }
      return [...BLOG_CATEGORIES];
    });
  } catch {
    return [...BLOG_CATEGORIES];
  }
}

export async function getGlobalSeoSettings(): Promise<CmsGlobalSeo> {
  try {
    const cached = await withCmsCache<CmsGlobalSeo | null>(
      "seo:global",
      async () => {
        const rows = await nextQueryRows<RowDataPacket[]>(
          "SELECT * FROM cms_global_seo_settings WHERE id = 1 LIMIT 1",
        );
        if (rows.length === 0) return null;
        const r = rows[0];
        return {
          siteName: String(r.site_name || SITE_NAME),
          titleTemplate: String(r.title_template || "%s | LoveCalculator"),
          defaultSeoTitle: String(
            r.default_seo_title ||
              "Love Calculator by Name | Free Love Percentage Test",
          ),
          defaultMetaDescription: String(
            r.default_meta_description ||
              "Try LoveCalculator’s free Love Calculator by Name. Enter two names to get an instant love percentage and a playful match message, just for fun.",
          ),
          defaultOgImage: String(r.default_og_image || DEFAULT_OG_IMAGE),
          websiteLogo: String(r.website_logo || "/favicon.png"),
          favicon: String(r.favicon || "/favicon.ico"),
          defaultRobotsIndex: Boolean(r.default_robots_index ?? 1),
          defaultRobotsFollow: Boolean(r.default_robots_follow ?? 1),
          canonicalBaseUrl: String(r.canonical_base_url || SITE_URL)
            .trim()
            .replace(/^http:\/\//i, "https://")
            .replace(/^https:\/\/www\./i, "https://")
            .replace(/\/$/, ""),
          contactEmail: String(
            r.contact_email || "hello@lovecalculatorname.com.co",
          ),
          twitterHandle: String(r.twitter_handle || ""),
          twitterCard: String(r.twitter_card || "summary_large_image"),
          googleVerification: String(r.google_verification || ""),
          ga4MeasurementId: String(r.ga4_measurement_id || ""),
          organizationSchemaJson: r.organization_schema_json
            ? String(r.organization_schema_json)
            : null,
          websiteSchemaJson: r.website_schema_json
            ? String(r.website_schema_json)
            : null,
          robotsTxtExtra: String(r.robots_txt_extra || ""),
          sitemapIncludeBlogs: Boolean(r.sitemap_include_blogs ?? 1),
          sitemapIncludePages: Boolean(r.sitemap_include_pages ?? 1),
        };
      },
    );
    if (cached) return cached;
  } catch {
    // Fallback below
  }

  return {
    siteName: SITE_NAME,
    titleTemplate: "%s | LoveCalculator",
    defaultSeoTitle: "Love Calculator by Name | Free Love Percentage Test",
    defaultMetaDescription:
      "Try LoveCalculator’s free Love Calculator by Name. Enter two names to get an instant love percentage and a playful match message, just for fun.",
    defaultOgImage: DEFAULT_OG_IMAGE,
    websiteLogo: "/favicon.png",
    favicon: "/favicon.ico",
    defaultRobotsIndex: true,
    defaultRobotsFollow: true,
    canonicalBaseUrl: SITE_URL,
    contactEmail: "hello@lovecalculatorname.com.co",
    twitterHandle: "",
    twitterCard: "summary_large_image",
    googleVerification: "",
    ga4MeasurementId: "",
    organizationSchemaJson: null,
    websiteSchemaJson: null,
    robotsTxtExtra: "",
    sitemapIncludeBlogs: true,
    sitemapIncludePages: true,
  };
}

export async function getAllPageSeoRows(): Promise<CmsPageSeoRow[]> {
  try {
    return await withCmsCache("seo:pages:all", async () => {
      const rows = await nextQueryRows<RowDataPacket[]>(
        "SELECT * FROM cms_page_seo ORDER BY id ASC",
      );
      return rows.map((r) => ({
        page_key: String(r.page_key),
        route_path: String(r.route_path),
        seo_title: String(r.seo_title),
        meta_description: String(r.meta_description),
        focus_keyword: r.focus_keyword ? String(r.focus_keyword) : null,
        secondary_keywords: parseJsonSafe<string[]>(r.secondary_keywords_json, []),
        canonical_url: r.canonical_url ? String(r.canonical_url) : null,
        robots_index: Boolean(r.robots_index),
        robots_follow: Boolean(r.robots_follow),
        og_title: r.og_title ? String(r.og_title) : null,
        og_description: r.og_description ? String(r.og_description) : null,
        og_image: r.og_image ? String(r.og_image) : null,
        twitter_title: r.twitter_title ? String(r.twitter_title) : null,
        twitter_description: r.twitter_description
          ? String(r.twitter_description)
          : null,
        twitter_image: r.twitter_image ? String(r.twitter_image) : null,
        structured_data_json: r.structured_data_json
          ? String(r.structured_data_json)
          : null,
        include_in_sitemap: Boolean(r.include_in_sitemap),
        sitemap_priority: Number(r.sitemap_priority ?? 0.7),
        sitemap_changefreq: String(r.sitemap_changefreq || "monthly"),
      }));
    });
  } catch {
    return [];
  }
}

export async function getPageSeoByKey(
  pageKey: string,
): Promise<CmsPageSeoRow | null> {
  try {
    const all = await getAllPageSeoRows();
    const fromAll = all.find((row) => row.page_key === pageKey);
    if (fromAll) return fromAll;

    return await withCmsCache(`seo:page:${pageKey}`, async () => {
      const rows = await nextQueryRows<RowDataPacket[]>(
        "SELECT * FROM cms_page_seo WHERE page_key = ? LIMIT 1",
        [pageKey],
      );
      if (rows.length === 0) return null;
      const r = rows[0];
      return {
        page_key: String(r.page_key),
        route_path: String(r.route_path),
        seo_title: String(r.seo_title),
        meta_description: String(r.meta_description),
        focus_keyword: r.focus_keyword ? String(r.focus_keyword) : null,
        secondary_keywords: parseJsonSafe<string[]>(r.secondary_keywords_json, []),
        canonical_url: r.canonical_url ? String(r.canonical_url) : null,
        robots_index: Boolean(r.robots_index),
        robots_follow: Boolean(r.robots_follow),
        og_title: r.og_title ? String(r.og_title) : null,
        og_description: r.og_description ? String(r.og_description) : null,
        og_image: r.og_image ? String(r.og_image) : null,
        twitter_title: r.twitter_title ? String(r.twitter_title) : null,
        twitter_description: r.twitter_description
          ? String(r.twitter_description)
          : null,
        twitter_image: r.twitter_image ? String(r.twitter_image) : null,
        structured_data_json: r.structured_data_json
          ? String(r.structured_data_json)
          : null,
        include_in_sitemap: Boolean(r.include_in_sitemap),
        sitemap_priority: Number(r.sitemap_priority ?? 0.7),
        sitemap_changefreq: String(r.sitemap_changefreq || "monthly"),
      };
    });
  } catch {
    return null;
  }
}

export async function resolveCmsPageMetadata(input: {
  pageKey: string;
  fallbackTitle: string;
  fallbackDescription: string;
  fallbackPath: string;
  keywords?: string[];
  noIndex?: boolean;
}): Promise<Metadata> {
  const [globalSeo, pageSeo] = await Promise.all([
    getGlobalSeoSettings(),
    getPageSeoByKey(input.pageKey),
  ]);

  if (!pageSeo) {
    return buildPageMetadata({
      title: input.fallbackTitle,
      description: input.fallbackDescription,
      path: input.fallbackPath,
      keywords: input.keywords,
      noIndex: input.noIndex ?? !globalSeo.defaultRobotsIndex,
      ogImage: globalSeo.defaultOgImage,
    });
  }

  const combinedKeywords = [
    ...(pageSeo.focus_keyword ? [pageSeo.focus_keyword] : []),
    ...pageSeo.secondary_keywords,
  ];

  return buildPageMetadata({
    title: pageSeo.seo_title || input.fallbackTitle,
    description: pageSeo.meta_description || input.fallbackDescription,
    path: pageSeo.route_path || input.fallbackPath,
    keywords:
      combinedKeywords.length > 0 ? combinedKeywords : input.keywords,
    noIndex: !pageSeo.robots_index,
    noFollow: !pageSeo.robots_follow,
    ogImage: pageSeo.og_image || globalSeo.defaultOgImage,
    ogTitle: pageSeo.og_title || undefined,
    ogDescription: pageSeo.og_description || undefined,
    twitterTitle: pageSeo.twitter_title || undefined,
    twitterDescription: pageSeo.twitter_description || undefined,
    twitterImage: pageSeo.twitter_image || undefined,
    canonicalOverride: pageSeo.canonical_url || undefined,
    siteNameOverride: globalSeo.siteName,
  });
}

export async function getPublishedPageContent(
  slug: string,
): Promise<CmsPageContent | null> {
  try {
    return await withCmsCache(`page:content:${slug}`, async () => {
      const rows = await nextQueryRows<RowDataPacket[]>(
        "SELECT published_content_json FROM cms_pages WHERE slug = ? AND status = 'published' LIMIT 1",
        [slug],
      );
      if (rows.length === 0) return null;
      return parseJsonSafe<CmsPageContent>(rows[0].published_content_json, {});
    });
  } catch {
    return null;
  }
}

export async function getPublishedFaqs(
  pageKey: string,
  fallback: ReadonlyArray<{ question: string; answer: string }>,
): Promise<ReadonlyArray<{ question: string; answer: string }>> {
  try {
    const cached = await withCmsCache(`faqs:${pageKey}`, async () => {
      const rows = await nextQueryRows<RowDataPacket[]>(
        "SELECT question, answer FROM cms_faqs WHERE page_key = ? AND is_active = 1 ORDER BY sort_order ASC, id ASC",
        [pageKey],
      );
      return rows.map((r) => ({
        question: String(r.question),
        answer: String(r.answer),
      }));
    });
    return cached.length > 0 ? cached : fallback;
  } catch {
    return fallback;
  }
}

export async function getApprovedTestimonials(
  pageKey: string,
  fallback: ReadonlyArray<{ quote: string; name: string; tag: string }>,
): Promise<ReadonlyArray<{ quote: string; name: string; tag: string }>> {
  try {
    const cached = await withCmsCache(`reviews:${pageKey}`, async () => {
      const rows = await nextQueryRows<RowDataPacket[]>(
        "SELECT quote, author_name, role_or_context FROM cms_reviews WHERE page_key = ? AND status = 'approved' ORDER BY id ASC",
        [pageKey],
      );
      return rows.map((r) => ({
        quote: String(r.quote),
        name: String(r.author_name),
        tag: String(r.role_or_context),
      }));
    });
    return cached.length > 0 ? cached : fallback;
  } catch {
    return fallback;
  }
}

export async function getCustomPageSchemas(
  pageKey: string,
): Promise<Array<Record<string, unknown>> | null> {
  try {
    return await withCmsCache(`schemas:${pageKey}`, async () => {
      const rows = await nextQueryRows<RowDataPacket[]>(
        "SELECT schemas_json FROM cms_page_seo WHERE page_key = ? LIMIT 1",
        [pageKey],
      );
      if (rows.length === 0 || !rows[0].schemas_json) return null;
      const arr = JSON.parse(String(rows[0].schemas_json)) as Array<{
        json?: string;
      }>;
      if (!Array.isArray(arr) || arr.length === 0) return null;
      const parsed: Array<Record<string, unknown>> = [];
      for (const item of arr) {
        if (item.json) {
          try {
            const obj = JSON.parse(item.json);
            if (obj && typeof obj === "object") parsed.push(obj);
          } catch {
            // skip invalid entry
          }
        }
      }
      return parsed.length > 0 ? parsed : null;
    });
  } catch {
    return null;
  }
}
