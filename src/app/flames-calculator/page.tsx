import type { Metadata } from "next";
import { Suspense } from "react";
import {
  FlamesPageClient,
  FlamesPageFallback,
} from "@/components/FlamesPageClient";
import { JsonLd } from "@/components/seo/JsonLd";
import { FLAMES_FAQ_ITEMS } from "@/data/content";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildPageMetadata,
  buildWebApplicationJsonLd,
} from "@/lib/seo";

const TITLE = "FLAMES Love Calculator | LoveCalculator";
const DESCRIPTION =
  "Friends, Lovers, Affection, Marriage, Enemies or Siblings. Enter two names and try the classic FLAMES love calculator game.";

export const metadata: Metadata = buildPageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: "/flames-calculator",
});

export default function FlamesCalculatorPage() {
  return (
    <>
      <JsonLd
        data={[
          buildBreadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "FLAMES Calculator", path: "/flames-calculator" },
          ]),
          buildWebApplicationJsonLd({
            name: TITLE,
            description: DESCRIPTION,
            path: "/flames-calculator",
          }),
          buildFaqJsonLd(FLAMES_FAQ_ITEMS),
        ]}
      />
      <Suspense fallback={<FlamesPageFallback />}>
        <FlamesPageClient />
      </Suspense>
    </>
  );
}
