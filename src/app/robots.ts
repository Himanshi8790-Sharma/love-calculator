import type { MetadataRoute } from "next";
import { getGlobalSeoSettings } from "@/lib/cms";

export const dynamic = "force-dynamic";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const globalSeo = await getGlobalSeoSettings();
  const baseUrl = globalSeo.canonicalBaseUrl;

  const extraDisallow = globalSeo.robotsTxtExtra
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.startsWith("/"));

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/api", "/result", ...extraDisallow],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  };
}
