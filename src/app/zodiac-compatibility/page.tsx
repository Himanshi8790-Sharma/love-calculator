import type { Metadata } from "next";
import { Suspense } from "react";
import {
  ZodiacPageClient,
  ZodiacPageFallback,
} from "@/components/ZodiacPageClient";

export const metadata: Metadata = {
  title: "Zodiac Compatibility | LoveCalculator",
  description:
    "Explore Zodiac Compatibility between two star signs with LoveCalculator.",
};

export default function ZodiacCompatibilityPage() {
  return (
    <Suspense fallback={<ZodiacPageFallback />}>
      <ZodiacPageClient />
    </Suspense>
  );
}
