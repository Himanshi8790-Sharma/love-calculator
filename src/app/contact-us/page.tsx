import type { Metadata } from "next";
import { ContactHeroSection } from "@/components/contact/ContactHeroSection";
import { ContactSplitSection } from "@/components/contact/ContactSplitSection";
import { CmsExtraSections } from "@/components/sections/CmsExtraSections";
import { CtaBannerSection } from "@/components/sections/CtaBannerSection";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  getPublishedPageContent,
  resolveCmsPageMetadata,
} from "@/lib/cms";
import { buildBreadcrumbJsonLd } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return resolveCmsPageMetadata({
    pageKey: "contact-us",
    fallbackTitle: "Contact Us | LoveCalculator",
    fallbackDescription:
      "Have feedback about LoveCalculator, spotted a layout issue or want to suggest a playful new feature for our love calculator? Send our team a message and we'll get back to you.",
    fallbackPath: "/contact-us/",
  });
}

export default async function ContactPage() {
  const pageContent = await getPublishedPageContent("contact-us");

  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Contact Us", path: "/contact-us/" },
        ])}
      />
      <ContactHeroSection />
      <ContactSplitSection />
      <CmsExtraSections sections={pageContent?.sections} />
      <CtaBannerSection />
    </>
  );
}
