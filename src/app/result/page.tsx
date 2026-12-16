import type { Metadata } from "next";
import { Suspense } from "react";
import {
  ResultPageClient,
  ResultPageFallback,
} from "@/components/ResultPageClient";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Your Love Score Result | LoveCalculator",
  description:
    "View your LoveCalculator name compatibility percentage and playful match message.",
  path: "/result",
  noIndex: true,
});

export default function ResultPage() {
  return (
    <Suspense fallback={<ResultPageFallback />}>
      <ResultPageClient />
    </Suspense>
  );
}
