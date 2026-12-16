import type { Metadata } from "next";
import { FaqHeroSection } from "@/components/faq/FaqHeroSection";
import { CtaBannerSection } from "@/components/sections/CtaBannerSection";
import { FaqSection } from "@/components/sections/FaqSection";
import { JsonLd } from "@/components/seo/JsonLd";
import { FAQ_PAGE_ITEMS } from "@/data/content";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildPageMetadata,
} from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Love Calculator FAQs | LoveCalculator",
  description:
    "Find clear answers about our love calculator by name, score bands, browser privacy, zodiac compatibility, and FLAMES.",
  path: "/faq",
});

export default function FaqPage() {
  return (
    <>
      <JsonLd
        data={[
          buildBreadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "FAQs", path: "/faq" },
          ]),
          buildFaqJsonLd(FAQ_PAGE_ITEMS),
        ]}
      />
      <FaqHeroSection />
      <FaqSection
        items={FAQ_PAGE_ITEMS}
        tag="Good to Know"
        title="Everything You Need to Know"
        subtitle="Quick answers about our love calculators, score bands, zodiac and FLAMES calculators, and browser privacy."
        background="page"
      />
      <CtaBannerSection />
    </>
  );
}
