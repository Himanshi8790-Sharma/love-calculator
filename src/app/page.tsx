import type { Metadata } from "next";
import { LoveCalculatorPage } from "@/components/LoveCalculatorPage";
import { JsonLd } from "@/components/seo/JsonLd";
import { FAQ_ITEMS } from "@/data/content";
import {
  buildFaqJsonLd,
  buildPageMetadata,
  buildWebApplicationJsonLd,
} from "@/lib/seo";

const HOME_TITLE = "Love Calculator by Name | Free Love Percentage Test";
const HOME_DESCRIPTION =
  "Try LoveCalculator’s free Love Calculator by Name. Enter two names to get an instant love percentage and a playful match message, just for fun.";

export const metadata: Metadata = buildPageMetadata({
  title: HOME_TITLE,
  description: HOME_DESCRIPTION,
  path: "/",
});

export default function HomePage() {
  return (
    <>
      <JsonLd
        data={[
          buildWebApplicationJsonLd({
            name: HOME_TITLE,
            description: HOME_DESCRIPTION,
            path: "/",
          }),
          buildFaqJsonLd(FAQ_ITEMS),
        ]}
      />
      <LoveCalculatorPage />
    </>
  );
}
