import type { Metadata } from "next";
import { Suspense } from "react";
import {
  ResultPageClient,
  ResultPageFallback,
} from "@/components/ResultPageClient";
import { resolveCmsPageMetadata } from "@/lib/cms";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return resolveCmsPageMetadata({
    pageKey: "result",
    fallbackTitle: "Your Love Score Result | LoveCalculator",
    fallbackDescription:
      "View your LoveCalculator name compatibility percentage and playful match message.",
    fallbackPath: "/result",
    noIndex: true,
  });
}

export default function ResultPage() {
  return (
    <Suspense fallback={<ResultPageFallback />}>
      <ResultPageClient />
    </Suspense>
  );
}
