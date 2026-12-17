import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  InfoPageShell,
  LegalDocumentBody,
  type LegalSectionItem,
} from "@/components/ui/InfoPageShell";
import { resolveCmsPageMetadata } from "@/lib/cms";
import { buildBreadcrumbJsonLd } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return resolveCmsPageMetadata({
    pageKey: "terms-and-conditions",
    fallbackTitle: "Terms and Conditions | LoveCalculator",
    fallbackDescription:
      "Read the terms for using LoveCalculator’s free love calculator, name compatibility, zodiac, and FLAMES tools.",
    fallbackPath: "/terms-and-conditions/",
    keywords: [
      "love calculator",
      "love name",
      "love generator",
      "calculator love",
      "love calculator by name",
      "true love calculator soulmate",
    ],
  });
}

const TERMS_SECTIONS: readonly LegalSectionItem[] = [
  {
    heading: "1. Acceptance of Terms",
    paragraphs: [
      "You agree to abide by these Terms and Conditions when using or accessing LoveCalculator. If you don't agree with any portion of these terms, discontinue your use of the website. All visitors and users to our love calculator feature, and other calculator features we provide, are covered by these terms.",
    ],
  },
  {
    heading: "2. Entertainment Purposes Only",
    paragraphs: [
      "LoveCalculator provides some free entertainment features, such as a Love Calculator, Love Name Compatibility, Zodiac Sign Compatibility, plus their beloved game FLAMES! Enter names and details, and get some fun results from our love generator.",
      "Fewer than score, compatibility predictions, and percentages are produced for entertainment. The love score given by a calculator is not to be the end-all-be-all of one's actual feelings, one's marriage or soul mate, nor is it a selling point. The results of our true love calculator soulmate are for fun and not marriage decisions.",
    ],
  },
  {
    heading: "3. Acceptable Use",
    paragraphs: [
      "LoveCalculator is used responsibly and legally on your part. In your use of our website, you agree not to:",
    ],
    bullets: [
      "Use bots, automated scripts, or excessive requests that may affect website performance.",
      "Attempt to access, damage, or interfere with our website's security or technical features.",
      "Copy, misuse or distribute Web material without authorization.",
      "Make use of love calculator outcomes by deceit, intimidation or hurt someone.",
    ],
  },
  {
    heading: "4. Intellectual Property and Limitation of Liability",
    paragraphs: [
      "Any original content, website design, graphics, branding and features on LoveCalculator are the property of LoveCalculator and/or do not belong to or are not the use of any individual. You can share your love name outcome or screenshots for your personal, non-commercial enjoyment.",
      "LoveCalculator is given on a non-sensitive basis and there are no warranties or liability for the availability and quality of the features and results provided. Love compatibility scores and predictions are not a factor involved in decisions that are made or misunderstandings or personal results.",
    ],
  },
  {
    heading: "5. Disclaimer of Warranties & Liability",
    paragraphs: [
      "LoveCalculator is a free love calculator, for fun, for entertainment, and for name games to be played. The results produced by our love name calculator, love generator, zodiac-related attributes and our Flame's game are for entertainment only. Love compatibility and soulmate forecasts are not guaranteed for accuracy or authenticity.",
      'Love results on a calculator should not be taken as advice for our love or a gauge of true love. The provision of LoveCalculator is "as is" and "as available" and is not covered by any conditions of warranties of any nature whatsoever. The results of your site are not a responsibility of ours and do not predicate any decisions you make.',
    ],
  },
  {
    heading: "6. Changes to Terms & Conditions",
    paragraphs: [
      "LoveCalculator reserves the right to update or modify these Terms & Conditions whenever it deems it necessary in accordance with changes made to website features, services or policies. This can include an update to our online love calculator by name, Instant Love, FLAMES, Compatibility by Zodiac, or any other interactive calculator.",
      "If the terms are modified, they will be re-published on this page and will have their 'Last Updated' date updated. If you use LoveCalculator after any changes, you agree to the updated Terms & Conditions.",
    ],
  },
  {
    heading: "7. Contact Information",
    paragraphs: [
      "Should you have any questions, concerns, or feedback regarding these Terms & Conditions or the use of our love calculator, feel free to contact our team.",
      "Email: hello@lovecalculatorname.com.co",
      "We appreciate your interest in LoveCalculator and hope you enjoy exploring our fun love generator, name compatibility games, and playful soulmate calculator!",
    ],
  },
] as const;

export default function TermsPage() {
  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Terms and Conditions", path: "/terms-and-conditions/" },
        ])}
      />
      <InfoPageShell
        tag="Legal & Usage"
        title="Terms and Conditions"
        subtitle="The simple ground rules for using LoveCalculator's love calculator, zodiac and FLAMES tools."
        lastUpdated="December 12, 2026"
      >
        <LegalDocumentBody sections={TERMS_SECTIONS} />
      </InfoPageShell>
    </>
  );
}
