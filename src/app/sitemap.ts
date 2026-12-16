import type { MetadataRoute } from "next";
import { BLOG_POSTS } from "@/data/blog";
import { SITE_URL, normalizeCanonicalPath } from "@/lib/seo";

const STATIC_ROUTES: ReadonlyArray<{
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
  { path: "/category/blog/", changeFrequency: "weekly", priority: 0.8 },
  { path: "/faq/", changeFrequency: "monthly", priority: 0.7 },
  { path: "/contact-us/", changeFrequency: "monthly", priority: 0.6 },
  { path: "/privacy-policy/", changeFrequency: "yearly", priority: 0.4 },
  { path: "/terms-and-conditions/", changeFrequency: "yearly", priority: 0.4 },
  { path: "/disclaimer/", changeFrequency: "yearly", priority: 0.4 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const staticEntries: MetadataRoute.Sitemap = STATIC_ROUTES.map((route) => ({
    url: `${SITE_URL}${normalizeCanonicalPath(route.path)}`,
    lastModified: now,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));

  const blogEntries: MetadataRoute.Sitemap = BLOG_POSTS.map((post) => ({
    url: `${SITE_URL}/category/blog/${post.slug}/`,
    lastModified: new Date(post.updatedAt),
    changeFrequency: "monthly",
    priority: 0.75,
  }));

  return [...staticEntries, ...blogEntries];
}
