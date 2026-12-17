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
    pageKey: "disclaimer",
    fallbackTitle: "Disclaimer | LoveCalculator",
    fallbackDescription:
      "Understand the playful nature of LoveCalculator’s love calculator, compatibility scores, and soulmate predictions, which are designed for entertainment purposes only.",
    fallbackPath: "/disclaimer",
  });
}

const DISCLAIMER_SECTIONS: readonly LegalSectionItem[] = [
  {
    heading: "1. For Entertainment Purposes Only",
    paragraphs: [
      "All the results that we produce with our love calculator like instant compatibility scores, love name match-ups, love generator prompts and true love calculator soulmate readings are purely for lighthearted fun and for your date night icebreakers. Despite the classic love calculator by name games or calculator love results are intended to whet appetites for fun, not predictions.",
    ],
  },
  {
    heading: "2. No Scientific or Professional Basis",
    paragraphs: [
      "Instead of scientific and psychological analysis LoveCalculator uses text-based rules, texts to delete, deterministic logic and pairing of letters in the same zodiac sign to calculate the results.",
    ],
    bullets: [
      "Scores cannot measure real human emotions, chemistry, compatibility, or long-term relationship potential.",
      "Outputs from any love generator or love calculator by name are not a substitute for professional counseling, relationship guidance, or personal advice.",
      "Please keep results in perspective and avoid basing major life or relationship decisions on a true love calculator soulmate score.",
    ],
  },
  {
    heading: "3. Consistent Results Without Future Guarantees",
    paragraphs: [
      "The Love calculator and the Love name features are designed in the way that the same name combination or the same input into the Love calculator gives the same output in the Love calculator in a given mode; allowing you to easily replay and compare with your partner or other people. Consistency isn't a ploy for a seamless experience; it is something strictly for it.",
    ],
  },
  {
    heading: "4. User Responsibility & Sharing",
    paragraphs: [
      "LoveCalculator is designed to be easy to use, minimalistic, and to have no sign-ups & no ads it is your responsibility to share or interpret your calculator love results. LoveCalculator does not control how scores or screenshots posted on social media and messaging apps are received or used, be sure to consider the privacy or feelings of others when sharing their score or a screenshot of their experience on these platforms.",
    ],
  },
  {
    heading: "5. Questions About This Disclaimer",
    paragraphs: [
      "If you have a question, suggestion, for example, or feedback on this Disclaimer or how our love calculator, love name, or love generator tools work, feel free to contact us at hello@lovecalculatorname.com.co. If you have a question about a calculator love mode, a love calculator by name game, or a true love calculator soulmate result, we are willing to hear you.",
    ],
  },
] as const;

export default function DisclaimerPage() {
  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Disclaimer", path: "/disclaimer" },
        ])}
      />
      <InfoPageShell
        tag="LEGAL"
        title="Disclaimer"
        subtitle="Understand the playful nature of LoveCalculator’s love calculator, compatibility scores, and soulmate predictions, which are designed for entertainment purposes only."
        lastUpdated="December 12, 2026"
      >
        <LegalDocumentBody sections={DISCLAIMER_SECTIONS} />
      </InfoPageShell>
    </>
  );
}
