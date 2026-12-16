import type { Metadata } from "next";
import { Suspense } from "react";
import {
  ZodiacPageClient,
  ZodiacPageFallback,
} from "@/components/ZodiacPageClient";
import { JsonLd } from "@/components/seo/JsonLd";
import { ZODIAC_FAQ_ITEMS } from "@/data/content";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildPageMetadata,
  buildWebApplicationJsonLd,
} from "@/lib/seo";

const TITLE = "Zodiac Compatibility | LoveCalculator";
const DESCRIPTION =
  "Explore Zodiac Compatibility between two star signs with LoveCalculator.";

export const metadata: Metadata = buildPageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: "/zodiac-compatibility",
});

export default function ZodiacCompatibilityPage() {
  return (
    <>
      <JsonLd
        data={[
          buildBreadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Zodiac Compatibility", path: "/zodiac-compatibility" },
          ]),
          buildWebApplicationJsonLd({
            name: TITLE,
            description: DESCRIPTION,
            path: "/zodiac-compatibility",
          }),
          buildFaqJsonLd(ZODIAC_FAQ_ITEMS),
        ]}
      />
      <Suspense fallback={<ZodiacPageFallback />}>
        <ZodiacPageClient />
      </Suspense>
    </>
  );
}
