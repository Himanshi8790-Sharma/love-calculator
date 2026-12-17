import type { MetadataRoute } from "next";
import {
  getAllPageSeoRows,
  getGlobalSeoSettings,
  getPublishedBlogPosts,
} from "@/lib/cms";
import { normalizeCanonicalPath } from "@/lib/seo";

export const dynamic = "force-dynamic";

const FALLBACK_ROUTES: ReadonlyArray<{
  path: string;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
  priority: number;
}> = [
  { path: "/", changeFrequency: "weekly", priority: 1.0 },
  { path: "/calculator/", changeFrequency: "weekly", priority: 0.9 },
  { path: "/zodiac-compatibility/", changeFrequency: "weekly", priority: 0.9 },
  { path: "/flames-calculator/", changeFrequency: "weekly", priority: 0.9 },
  { path: "/how-it-works/", changeFrequency: "monthly", priority: 0.8 },
  { path: "/about-us/", changeFrequency: "monthly", priority: 0.7 },
  { path: "/blog/", changeFrequency: "weekly", priority: 0.8 },
  { path: "/faq/", changeFrequency: "monthly", priority: 0.7 },
  { path: "/contact-us/", changeFrequency: "monthly", priority: 0.6 },
  { path: "/privacy-policy/", changeFrequency: "yearly", priority: 0.4 },
  { path: "/terms-and-conditions/", changeFrequency: "yearly", priority: 0.4 },
  { path: "/disclaimer/", changeFrequency: "yearly", priority: 0.4 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const [globalSeo, pageRules, blogs] = await Promise.all([
    getGlobalSeoSettings(),
    getAllPageSeoRows(),
    getPublishedBlogPosts(),
  ]);

  const baseUrl = globalSeo.canonicalBaseUrl;

  const pageEntries: MetadataRoute.Sitemap = !globalSeo.sitemapIncludePages
    ? []
    : pageRules.length > 0
      ? pageRules
          .filter((r) => r.include_in_sitemap && r.robots_index)
          .map((r) => ({
            url: `${baseUrl}${normalizeCanonicalPath(r.route_path)}`,
            lastModified: now,
            changeFrequency:
              (r.sitemap_changefreq as MetadataRoute.Sitemap[number]["changeFrequency"]) ||
              "monthly",
            priority: Number(r.sitemap_priority || 0.7),
          }))
      : FALLBACK_ROUTES.map((route) => ({
          url: `${baseUrl}${normalizeCanonicalPath(route.path)}`,
          lastModified: now,
          changeFrequency: route.changeFrequency,
          priority: route.priority,
        }));

  const blogEntries: MetadataRoute.Sitemap = !globalSeo.sitemapIncludeBlogs
    ? []
    : blogs
        .filter((post) => post.seo?.robotsIndex !== false)
        .map((post) => ({
          url: `${baseUrl}/blog/category/${post.slug}/`,
          lastModified: new Date(post.isoUpdatedAt || post.updatedAt),
          changeFrequency: "monthly" as const,
          priority: 0.75,
        }));

  return [...pageEntries, ...blogEntries];
}
