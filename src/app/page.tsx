import type { Metadata } from "next";
import { LoveCalculatorPage } from "@/components/LoveCalculatorPage";
import { JsonLd } from "@/components/seo/JsonLd";
import { FAQ_ITEMS, TESTIMONIALS } from "@/data/content";
import {
  getApprovedTestimonials,
  getCustomPageSchemas,
  getPublishedBlogPosts,
  getPublishedFaqs,
  resolveCmsPageMetadata,
} from "@/lib/cms";
import { buildFaqJsonLd, buildWebApplicationJsonLd } from "@/lib/seo";

export const dynamic = "force-dynamic";

const HOME_TITLE = "Love Calculator by Name | Free Love Percentage Test";
const HOME_DESCRIPTION =
  "Try LoveCalculator’s free Love Calculator by Name. Enter two names to get an instant love percentage and a playful match message, just for fun.";

export async function generateMetadata(): Promise<Metadata> {
  return resolveCmsPageMetadata({
    pageKey: "home",
    fallbackTitle: HOME_TITLE,
    fallbackDescription: HOME_DESCRIPTION,
    fallbackPath: "/",
  });
}

export default async function HomePage() {
  const [blogPosts, faqItems, testimonials, customSchemas] = await Promise.all([
    getPublishedBlogPosts(),
    getPublishedFaqs("home", FAQ_ITEMS),
    getApprovedTestimonials("home", TESTIMONIALS),
    getCustomPageSchemas("home"),
  ]);

  const jsonLdData = customSchemas ?? [
    buildWebApplicationJsonLd({
      name: HOME_TITLE,
      description: HOME_DESCRIPTION,
      path: "/",
    }),
    buildFaqJsonLd(faqItems),
  ];

  return (
    <>
      <JsonLd data={jsonLdData} />
      <LoveCalculatorPage
        blogPosts={blogPosts}
        faqItems={faqItems}
        testimonials={testimonials}
      />
    </>
  );
}
