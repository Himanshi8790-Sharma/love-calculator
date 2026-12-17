import type { Metadata } from "next";
import { BlogExplorerClient } from "@/components/blog/BlogExplorerClient";
import { CtaBannerSection } from "@/components/sections/CtaBannerSection";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  getBlogCategoryNames,
  getPublishedBlogPosts,
  getPublishedPageContent,
  resolveCmsPageMetadata,
} from "@/lib/cms";
import { buildBreadcrumbJsonLd } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return resolveCmsPageMetadata({
    pageKey: "blog",
    fallbackTitle: "LoveCalculator Playbook & Stories | LoveCalculator",
    fallbackDescription:
      "Lighthearted reads on nostalgic schoolyard games, name-matching fun, sign chemistry, and date-night sparks kept clean, quick, and ad-free.",
    fallbackPath: "/blog/",
  });
}

export default async function BlogPage() {
  const [posts, categories, pageContent] = await Promise.all([
    getPublishedBlogPosts(),
    getBlogCategoryNames(),
    getPublishedPageContent("blog"),
  ]);

  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Blog", path: "/blog/" },
        ])}
      />
      <BlogExplorerClient posts={posts} categories={categories} />
      <CtaBannerSection
        title={
          pageContent?.ctaHeading || "Ready To Try A Quick Love Calculator?"
        }
        description={
          pageContent?.ctaDescription ||
          "Type in a love name pairing, spin up a love generator match, and jump right in—zero ads, zero sign-ups."
        }
        ctaLabel={pageContent?.ctaButtonLabel || "Try the Love Calculator →"}
      />
    </>
  );
}
