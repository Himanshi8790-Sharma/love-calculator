import type { Metadata } from "next";
import { FaqHeroSection } from "@/components/faq/FaqHeroSection";
import { CtaBannerSection } from "@/components/sections/CtaBannerSection";
import { FaqSection } from "@/components/sections/FaqSection";
import { JsonLd } from "@/components/seo/JsonLd";
import { FAQ_PAGE_ITEMS } from "@/data/content";
import {
  getCustomPageSchemas,
  getPublishedFaqs,
  resolveCmsPageMetadata,
} from "@/lib/cms";
import { buildBreadcrumbJsonLd, buildFaqJsonLd } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return resolveCmsPageMetadata({
    pageKey: "faq",
    fallbackTitle: "Love Calculator FAQs | LoveCalculator",
    fallbackDescription:
      "Find clear answers about our love calculator by name, score bands, browser privacy, zodiac compatibility, and FLAMES.",
    fallbackPath: "/faq",
  });
}

export default async function FaqPage() {
  const [faqItems, customSchemas] = await Promise.all([
    getPublishedFaqs("faq", FAQ_PAGE_ITEMS),
    getCustomPageSchemas("faq"),
  ]);

  const jsonLdData = customSchemas ?? [
    buildBreadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "FAQs", path: "/faq" },
    ]),
    buildFaqJsonLd(faqItems),
  ];

  return (
    <>
      <JsonLd data={jsonLdData} />
      <FaqHeroSection />
      <FaqSection
        items={faqItems}
        tag="Good to Know"
        title="Everything You Need to Know"
        subtitle="Quick answers about our love calculators, score bands, zodiac and FLAMES calculators, and browser privacy."
        background="page"
      />
      <CtaBannerSection />
    </>
  );
}
