import type { Metadata } from "next";
import { ContactHeroSection } from "@/components/contact/ContactHeroSection";
import { ContactSplitSection } from "@/components/contact/ContactSplitSection";
import { CtaBannerSection } from "@/components/sections/CtaBannerSection";

export const metadata: Metadata = {
  title: "Contact Us | LoveCalculator",
  description:
    "Have feedback about LoveCalculator, spotted a layout issue or want to suggest a playful new feature for our love calculator? Send our team a message and we'll get back to you.",
};

export default function ContactPage() {
  return (
    <>
      <ContactHeroSection />
      <ContactSplitSection />
      <CtaBannerSection />
    </>
  );
}
