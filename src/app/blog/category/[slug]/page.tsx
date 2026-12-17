import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BlogDetailView } from "@/components/blog/BlogDetailView";
import { CtaBannerSection } from "@/components/sections/CtaBannerSection";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  getPublishedBlogPostBySlug,
  getPublishedRelatedBlogPosts,
} from "@/lib/cms";
import {
  buildBlogPostingJsonLd,
  buildBreadcrumbJsonLd,
  buildPageMetadata,
} from "@/lib/seo";

export const dynamic = "force-dynamic";

type BlogDetailPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: BlogDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPublishedBlogPostBySlug(slug);

  if (!post) {
    return buildPageMetadata({
      title: "Article Not Found | LoveCalculator",
      description: "The requested blog article could not be found.",
      path: `/blog/category/${slug}/`,
      noIndex: true,
    });
  }

  return buildPageMetadata({
    title: post.seo?.seoTitle || `${post.title} | LoveCalculator Blog`,
    description: post.seo?.seoDescription || post.excerpt,
    path: `/blog/category/${post.slug}/`,
    keywords: post.seo?.focusKeyword
      ? [post.seo.focusKeyword, ...post.topics]
      : [...post.topics],
    noIndex: post.seo ? !post.seo.robotsIndex : false,
    noFollow: post.seo ? !post.seo.robotsFollow : false,
    type: "article",
    ogImage: post.seo?.socialImage || post.image.src,
    ogTitle: post.seo?.ogTitle || undefined,
    ogDescription: post.seo?.ogDescription || undefined,
    canonicalOverride: post.seo?.canonicalUrl || undefined,
    publishedTime:
      post.isoPublishedAt || new Date(post.publishedAt).toISOString(),
    modifiedTime: post.isoUpdatedAt || new Date(post.updatedAt).toISOString(),
    authorName: post.author.name,
  });
}

export default async function BlogDetailPage({ params }: BlogDetailPageProps) {
  const { slug } = await params;
  const post = await getPublishedBlogPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const relatedPosts = await getPublishedRelatedBlogPosts(post.slug, 3);
  const articleSchema = buildBlogPostingJsonLd(post);
  if (post.seo?.schemaType && post.seo.schemaType !== "BlogPosting") {
    (articleSchema as Record<string, unknown>)["@type"] = post.seo.schemaType;
  }

  let customSchemaObj: Record<string, unknown> | null = null;
  if (post.seo?.schemaCustom) {
    try {
      const parsed = JSON.parse(post.seo.schemaCustom);
      if (parsed && typeof parsed === "object") {
        customSchemaObj = parsed as Record<string, unknown>;
      }
    } catch {
      customSchemaObj = null;
    }
  }

  return (
    <>
      <JsonLd
        data={[
          buildBreadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Blog", path: "/blog/" },
            { name: post.title, path: `/blog/category/${post.slug}/` },
          ]),
          articleSchema,
          ...(customSchemaObj ? [customSchemaObj] : []),
        ]}
      />
      <BlogDetailView post={post} relatedPosts={relatedPosts} />
      <CtaBannerSection />
    </>
  );
}
