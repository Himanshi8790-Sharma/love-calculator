import type { Metadata } from "next";
import { AboutHeroSection } from "@/components/about/AboutHeroSection";
import { AboutMissionValuesSection } from "@/components/about/AboutMissionValuesSection";
import { AboutProcessVisualSection } from "@/components/about/AboutProcessVisualSection";
import { AboutStorySection } from "@/components/about/AboutStorySection";
import { AboutWhyChooseSection } from "@/components/about/AboutWhyChooseSection";
import { CmsExtraSections } from "@/components/sections/CmsExtraSections";
import { CtaBannerSection } from "@/components/sections/CtaBannerSection";
import { FaqSection } from "@/components/sections/FaqSection";
import { TestimonialsSection } from "@/components/sections/TestimonialsSection";
import { JsonLd } from "@/components/seo/JsonLd";
import { ABOUT_FAQ_ITEMS, ABOUT_TESTIMONIALS } from "@/data/content";
import {
  getApprovedTestimonials,
  getCustomPageSchemas,
  getPublishedFaqs,
  getPublishedPageContent,
  resolveCmsPageMetadata,
} from "@/lib/cms";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
} from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return resolveCmsPageMetadata({
    pageKey: "about-us",
    fallbackTitle: "About Us | LoveCalculator",
    fallbackDescription:
      "Discover the story, mission, values, and privacy-first design behind LoveCalculator’s free Love, Zodiac, and FLAMES calculators.",
    fallbackPath: "/about-us",
  });
}

export default async function AboutPage() {
  const [pageContent, faqItems, testimonials, customSchemas] = await Promise.all([
    getPublishedPageContent("about-us"),
    getPublishedFaqs("about-us", ABOUT_FAQ_ITEMS),
    getApprovedTestimonials("about-us", ABOUT_TESTIMONIALS),
    getCustomPageSchemas("about-us"),
  ]);

  const jsonLdData = customSchemas ?? [
    buildBreadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "About Us", path: "/about-us" },
    ]),
    buildFaqJsonLd(faqItems),
  ];

  return (
    <>
      <JsonLd data={jsonLdData} />
      <AboutHeroSection />
      <AboutStorySection />
      <AboutMissionValuesSection />
      <AboutWhyChooseSection />
      <AboutProcessVisualSection />
      <TestimonialsSection
        items={testimonials}
        tag="LOVE CALCULATOR REVIEWS"
        title="Kind Words From Our Love Calculator Fans"
        subtitle="Couples, friends and crushes share why they keep coming back to LoveCalculator."
      />
      <FaqSection
        items={faqItems}
        tag="GOOD TO KNOW"
        title="Frequently Asked Questions"
        background="soft"
      />
      <CmsExtraSections sections={pageContent?.sections} />
      <CtaBannerSection
        title="Ready to explore your love spark?"
        description="Try our free Love, Zodiac Compatibility, or FLAMES calculators right now."
        ctaLabel="Test Your Love →"
        ctaHref="/calculator"
      />
    </>
  );
}
