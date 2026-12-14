import type { Metadata } from "next";
import { Suspense } from "react";
import {
  ResultPageClient,
  ResultPageFallback,
} from "@/components/ResultPageClient";

export const metadata: Metadata = {
  title: "Your Love Score Result | LoveCalculator",
  description:
    "View your LoveCalculator name compatibility percentage and playful match message.",
};

export default function ResultPage() {
  return (
    <Suspense fallback={<ResultPageFallback />}>
      <ResultPageClient />
    </Suspense>
  );
}
