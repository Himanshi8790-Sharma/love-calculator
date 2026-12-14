import type { Metadata } from "next";
import { HowItWorksFormulaSection } from "@/components/how-it-works/HowItWorksFormulaSection";
import { HowItWorksHeroSection } from "@/components/how-it-works/HowItWorksHeroSection";
import { HowItWorksModesSection } from "@/components/how-it-works/HowItWorksModesSection";
import { HowItWorksScoreBandsSection } from "@/components/how-it-works/HowItWorksScoreBandsSection";
import { HowItWorksThreeStepsSection } from "@/components/how-it-works/HowItWorksThreeStepsSection";
import { CtaBannerSection } from "@/components/sections/CtaBannerSection";
import { FaqSection } from "@/components/sections/FaqSection";
import { TestimonialsSection } from "@/components/sections/TestimonialsSection";
import {
  HOW_IT_WORKS_FAQ_ITEMS,
  HOW_IT_WORKS_TESTIMONIALS,
} from "@/data/content";

export const metadata: Metadata = {
  title: "How It Works | LoveCalculator",
  description:
    "Learn how LoveCalculator cleans two names, compares compatibility modes, explains every love score band, and generates a repeatable love percentage.",
};

export default function HowItWorksPage() {
  return (
    <>
      <HowItWorksHeroSection />
      <HowItWorksThreeStepsSection />
      <HowItWorksScoreBandsSection />
      <HowItWorksFormulaSection />
      <HowItWorksModesSection />
      <TestimonialsSection
        items={HOW_IT_WORKS_TESTIMONIALS}
        tag="TESTIMONIALS"
        title="What Do People Say About Our Love Calculator?"
        subtitle="See how couples, friends and crushes enjoy checking their love percentage with us."
      />
      <FaqSection
        items={HOW_IT_WORKS_FAQ_ITEMS}
        tag="HOW THE LOVE CALCULATOR WORKS"
        title="Frequently Asked Questions"
        background="soft"
      />
      <CtaBannerSection />
    </>
  );
}
