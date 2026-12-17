import type { Metadata } from "next";
import { Suspense } from "react";
import {
  CalculatorPageClient,
  CalculatorPageFallback,
} from "@/components/CalculatorPageClient";
import { JsonLd } from "@/components/seo/JsonLd";
import { FAQ_ITEMS } from "@/data/content";
import { resolveCmsPageMetadata } from "@/lib/cms";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildWebApplicationJsonLd,
} from "@/lib/seo";

export const dynamic = "force-dynamic";

const TITLE = "Love Calculator | LoveCalculator";
const DESCRIPTION =
  "Enter two names in LoveCalculator’s free Love Calculator to get an instant compatibility percentage and playful match message.";

export async function generateMetadata(): Promise<Metadata> {
  return resolveCmsPageMetadata({
    pageKey: "calculator",
    fallbackTitle: TITLE,
    fallbackDescription: DESCRIPTION,
    fallbackPath: "/calculator",
  });
}

export default function CalculatorPage() {
  return (
    <>
      <JsonLd
        data={[
          buildBreadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Love Calculator", path: "/calculator" },
          ]),
          buildWebApplicationJsonLd({
            name: TITLE,
            description: DESCRIPTION,
            path: "/calculator",
          }),
          buildFaqJsonLd(FAQ_ITEMS),
        ]}
      />
      <Suspense fallback={<CalculatorPageFallback />}>
        <CalculatorPageClient />
      </Suspense>
    </>
  );
}
