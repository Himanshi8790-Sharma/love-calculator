import type { Metadata } from "next";
import { BlogExplorerClient } from "@/components/blog/BlogExplorerClient";
import { CtaBannerSection } from "@/components/sections/CtaBannerSection";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "LoveCalculator Playbook & Stories | LoveCalculator",
  description:
    "Lighthearted reads on nostalgic schoolyard games, name-matching fun, sign chemistry, and date-night sparks kept clean, quick, and ad-free.",
  path: "/category/blog/",
});

export default function BlogPage() {
  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Blog", path: "/category/blog/" },
        ])}
      />
      <BlogExplorerClient />
      <CtaBannerSection
        title="Ready To Try A Quick Love Calculator?"
        description="Type in a love name pairing, spin up a love generator match, and jump right in—zero ads, zero sign-ups."
        ctaLabel="Try the Love Calculator →"
      />
    </>
  );
}
