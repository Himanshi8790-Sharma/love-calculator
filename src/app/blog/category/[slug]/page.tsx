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
  buildPageMetadata,
  resolveBlogCanonicalUrl,
  resolveBlogJsonLdSchemas,
} from "@/lib/seo";

export const revalidate = 300;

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

  const canonicalUrl = resolveBlogCanonicalUrl(
    post.slug,
    post.seo?.canonicalUrl,
  );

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
    canonicalOverride: canonicalUrl,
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
  const jsonLdSchemas = resolveBlogJsonLdSchemas(post);

  return (
    <>
      <JsonLd data={jsonLdSchemas} />
      <BlogDetailView post={post} relatedPosts={relatedPosts} />
      <CtaBannerSection />
    </>
  );
}
