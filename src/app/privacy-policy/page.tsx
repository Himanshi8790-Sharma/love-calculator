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
    pageKey: "privacy-policy",
    fallbackTitle: "Privacy Policy | LoveCalculator",
    fallbackDescription:
      "Learn how LoveCalculator’s free love calculator handles browser inputs, shared result links, and support inquiries.",
    fallbackPath: "/privacy-policy",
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

const PRIVACY_SECTIONS: readonly LegalSectionItem[] = [
  {
    heading: "1. Overview",
    paragraphs: [
      "LoveCalculator is a free love calculator solely for fun and we want you to feel comfortable using it. This Privacy Policy provides an overview of the processing of your data when you use our love calculator by name, Zodiac Compatibility Calculator, FLAMES Calculator and support pages. We don't complicate things so you will see the good as well as the bad habits we adopt.",
    ],
  },
  {
    heading: "2. Information Entered Into Calculators",
    paragraphs: [
      "Names, genders or zodiac signs are typed into LoveCalculator and all calculations are then performed locally, within your browser session. Your love name entries remain on your device for your use with the tool.",
    ],
    bullets: [
      "We do not save, archive or store the names you enter in any user database.",
      "You never need an account, password or phone number to use any calculator.",
      "We do not sell or rent your calculator inputs to anyone.",
    ],
  },
  {
    heading: "3. Shareable Result Links",
    paragraphs: [
      "If you choose to copy or share a result link, the names of zodiac signs you selected may appear in the link's web address (the URL query string). This will allow the score to be viewed in the same browser that the one opening the score.",
      "If it ever comes to a decision to share it will always be an option. You share it only with people you trust; a link is made just after you click one of the share or copy buttons.",
    ],
  },
  {
    heading: "4. Contact Inquiries",
    paragraphs: [
      "If you write to us through the Contact page or email us at hello@lovecalculatorname.com.co, we receive the name, email address and message you send. We use these details only to read your message and reply to you.",
      "Please don't include sensitive personal, financial or confidential information in your messages.",
    ],
  },
  {
    heading: "5. Cookies & Third-Party Platforms",
    paragraphs: [
      "LoveCalculator is built to run with as little tracking as possible. We don't create user profiles or follow you around the web. If you use a share button to send a result through an outside platform such as WhatsApp or Facebook, you leave LoveCalculator and that platform's own privacy policy applies. We can't control how those services handle your information, so please read their policies before you share.",
    ],
  },
  {
    heading: "6. Children's Privacy",
    paragraphs: [
      "LoveCalculator is a lighthearted entertainment site made for a general audience. It is not aimed at children under 13, and we do not knowingly collect personal information from them. If you believe a child has sent us personal details, please email us and we will delete them.",
    ],
  },
  {
    heading: "7. Policy Updates & Contact",
    paragraphs: [
      'We may update this Privacy Policy from time to time to reflect changes to our love calculator or to explain our practices more clearly. When we do, the new version will appear on this page with a new "Last Updated" date.',
      "If you have any privacy questions, email us at hello@lovecalculatorname.com.co.",
    ],
  },
] as const;

export default function PrivacyPolicyPage() {
  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Privacy Policy", path: "/privacy-policy" },
        ])}
      />
      <InfoPageShell
        tag="Legal"
        title="Privacy Policy"
        subtitle="How LoveCalculator handles your browser inputs, shared links and support inquiries."
        lastUpdated="December 12, 2026"
      >
        <LegalDocumentBody sections={PRIVACY_SECTIONS} />
      </InfoPageShell>
    </>
  );
}
