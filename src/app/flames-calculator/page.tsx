import type { Metadata } from "next";
import { Suspense } from "react";
import {
  FlamesPageClient,
  FlamesPageFallback,
} from "@/components/FlamesPageClient";
import { JsonLd } from "@/components/seo/JsonLd";
import { FLAMES_FAQ_ITEMS } from "@/data/content";
import { resolveCmsPageMetadata } from "@/lib/cms";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildWebApplicationJsonLd,
} from "@/lib/seo";

export const dynamic = "force-dynamic";

const TITLE = "FLAMES Love Calculator | LoveCalculator";
const DESCRIPTION =
  "Friends, Lovers, Affection, Marriage, Enemies or Siblings. Enter two names and try the classic FLAMES love calculator game.";

export async function generateMetadata(): Promise<Metadata> {
  return resolveCmsPageMetadata({
    pageKey: "flames-calculator",
    fallbackTitle: TITLE,
    fallbackDescription: DESCRIPTION,
    fallbackPath: "/flames-calculator",
  });
}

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
