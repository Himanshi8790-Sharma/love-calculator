import type { Metadata } from "next";
import { BlogExplorerClient } from "@/components/blog/BlogExplorerClient";
import { CtaBannerSection } from "@/components/sections/CtaBannerSection";

export const metadata: Metadata = {
  title: "LoveCalculator Playbook & Stories | LoveCalculator",
  description:
    "Lighthearted reads on nostalgic schoolyard games, name-matching fun, sign chemistry, and date-night sparks kept clean, quick, and ad-free.",
};

export default function BlogPage() {
  return (
    <>
      <BlogExplorerClient />
      <CtaBannerSection
        title="Ready To Try A Quick Love Calculator?"
        description="Type in a love name pairing, spin up a love generator match, and jump right in—zero ads, zero sign-ups."
        ctaLabel="Try the Love Calculator →"
      />
    </>
  );
}
