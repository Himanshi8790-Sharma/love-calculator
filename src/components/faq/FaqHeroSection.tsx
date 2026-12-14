import {
  BookOpen,
  HelpCircle,
  MessageCircleQuestion,
  ShieldCheck,
} from "lucide-react";
import { SupportHeroLayout } from "@/components/ui/SupportHeroLayout";

const FAQ_TOPICS = [
  { code: "01", label: "Love Calculator", href: "#faq" },
  { code: "02", label: "Score Meaning", href: "#faq" },
  { code: "03", label: "Privacy & Modes", href: "#faq" },
] as const;

const FAQ_QUICK_LINKS = [
  {
    title: "Understanding Love Scores",
    subtitle: "Learn how each love name is cleaned and scored",
    href: "/how-it-works",
    Icon: BookOpen,
  },
  {
    title: "Privacy & Playful Modes",
    subtitle: "Check Crush, Dating, Zodiac & FLAMES rules",
    href: "#faq",
    Icon: ShieldCheck,
  },
] as const;

/** Fold 1 Help Center hero section for the FAQ page. */
export function FaqHeroSection() {
  return (
    <SupportHeroLayout
      badgeLabel="Love Calculator Help Center"
      BadgeIcon={HelpCircle}
      headingLine1="Everything You Need to Know About Love"
      headingAccent="Compatibility"
      description="Find quick, clear answers about how LoveCalculator works, from the love calculator by name and score bands to browser privacy, zodiac matches and FLAMES."
      topicsHeading="Explore Help Topics"
      topics={FAQ_TOPICS}
      cardTitle="How Can We Help?"
      cardSubtitle="Explore helpful answers"
      CardHeaderIcon={MessageCircleQuestion}
      quickLinks={FAQ_QUICK_LINKS}
      footerNote="Clear explanations so every love calculator check stays fun."
    />
  );
}
