import type { Metadata } from "next";
import { Suspense } from "react";
import {
  ZodiacPageClient,
  ZodiacPageFallback,
} from "@/components/ZodiacPageClient";
import { JsonLd } from "@/components/seo/JsonLd";
import { ZODIAC_FAQ_ITEMS } from "@/data/content";
import { resolveCmsPageMetadata } from "@/lib/cms";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildWebApplicationJsonLd,
} from "@/lib/seo";

export const dynamic = "force-dynamic";

const TITLE = "Zodiac Compatibility | LoveCalculator";
const DESCRIPTION =
  "Explore Zodiac Compatibility between two star signs with LoveCalculator.";

export async function generateMetadata(): Promise<Metadata> {
  return resolveCmsPageMetadata({
    pageKey: "zodiac-compatibility",
    fallbackTitle: TITLE,
    fallbackDescription: DESCRIPTION,
    fallbackPath: "/zodiac-compatibility",
  });
}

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
