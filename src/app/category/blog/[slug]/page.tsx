import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BlogDetailView } from "@/components/blog/BlogDetailView";
import { CtaBannerSection } from "@/components/sections/CtaBannerSection";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  BLOG_POSTS,
  getBlogPostBySlug,
  getRelatedBlogPosts,
} from "@/data/blog";
import {
  buildBlogPostingJsonLd,
  buildBreadcrumbJsonLd,
  buildPageMetadata,
} from "@/lib/seo";

type BlogDetailPageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return BLOG_POSTS.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: BlogDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);

  if (!post) {
    return buildPageMetadata({
      title: "Article Not Found | LoveCalculator",
      description: "The requested blog article could not be found.",
      path: `/category/blog/${slug}/`,
      noIndex: true,
    });
  }

  return buildPageMetadata({
    title: `${post.title} | LoveCalculator Blog`,
    description: post.excerpt,
    path: `/category/blog/${post.slug}/`,
    type: "article",
    ogImage: post.image.src,
    publishedTime: new Date(post.publishedAt).toISOString(),
    modifiedTime: new Date(post.updatedAt).toISOString(),
    authorName: post.author.name,
  });
}

export default async function BlogDetailPage({ params }: BlogDetailPageProps) {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const relatedPosts = getRelatedBlogPosts(post.slug, 3);

  return (
    <>
      <JsonLd
        data={[
          buildBreadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Blog", path: "/category/blog/" },
            { name: post.title, path: `/category/blog/${post.slug}/` },
          ]),
          buildBlogPostingJsonLd(post),
        ]}
      />
      <BlogDetailView post={post} relatedPosts={relatedPosts} />
      <CtaBannerSection />
    </>
  );
}
