import type { Metadata } from "next";
import { HowItWorksFormulaSection } from "@/components/how-it-works/HowItWorksFormulaSection";
import { HowItWorksHeroSection } from "@/components/how-it-works/HowItWorksHeroSection";
import { HowItWorksModesSection } from "@/components/how-it-works/HowItWorksModesSection";
import { HowItWorksScoreBandsSection } from "@/components/how-it-works/HowItWorksScoreBandsSection";
import { HowItWorksThreeStepsSection } from "@/components/how-it-works/HowItWorksThreeStepsSection";
import { CtaBannerSection } from "@/components/sections/CtaBannerSection";
import { FaqSection } from "@/components/sections/FaqSection";
import { TestimonialsSection } from "@/components/sections/TestimonialsSection";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  HOW_IT_WORKS_FAQ_ITEMS,
  HOW_IT_WORKS_TESTIMONIALS,
} from "@/data/content";
import {
  getApprovedTestimonials,
  getCustomPageSchemas,
  getPublishedFaqs,
  resolveCmsPageMetadata,
} from "@/lib/cms";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
} from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return resolveCmsPageMetadata({
    pageKey: "how-it-works",
    fallbackTitle: "How It Works | LoveCalculator",
    fallbackDescription:
      "Learn how LoveCalculator cleans two names, compares compatibility modes, explains every love score band, and generates a repeatable love percentage.",
    fallbackPath: "/how-it-works",
  });
}

export default async function HowItWorksPage() {
  const [faqItems, testimonials, customSchemas] = await Promise.all([
    getPublishedFaqs("how-it-works", HOW_IT_WORKS_FAQ_ITEMS),
    getApprovedTestimonials("how-it-works", HOW_IT_WORKS_TESTIMONIALS),
    getCustomPageSchemas("how-it-works"),
  ]);

  const jsonLdData = customSchemas ?? [
    buildBreadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "How It Works", path: "/how-it-works" },
    ]),
    buildFaqJsonLd(faqItems),
  ];

  return (
    <>
      <JsonLd data={jsonLdData} />
      <HowItWorksHeroSection />
      <HowItWorksThreeStepsSection />
      <HowItWorksScoreBandsSection />
      <HowItWorksFormulaSection />
      <HowItWorksModesSection />
      <TestimonialsSection
        items={testimonials}
        tag="TESTIMONIALS"
        title="What Do People Say About Our Love Calculator?"
        subtitle="See how couples, friends and crushes enjoy checking their love percentage with us."
      />
      <FaqSection
        items={faqItems}
        tag="HOW THE LOVE CALCULATOR WORKS"
        title="Frequently Asked Questions"
        background="soft"
      />
      <CtaBannerSection />
    </>
  );
}
