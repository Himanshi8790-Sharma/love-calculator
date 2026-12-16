import type { Metadata } from "next";
import { ContactHeroSection } from "@/components/contact/ContactHeroSection";
import { ContactSplitSection } from "@/components/contact/ContactSplitSection";
import { CtaBannerSection } from "@/components/sections/CtaBannerSection";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Contact Us | LoveCalculator",
  description:
    "Have feedback about LoveCalculator, spotted a layout issue or want to suggest a playful new feature for our love calculator? Send our team a message and we'll get back to you.",
  path: "/contact-us/",
});

export default function ContactPage() {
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
      <CtaBannerSection />
    </>
  );
}
