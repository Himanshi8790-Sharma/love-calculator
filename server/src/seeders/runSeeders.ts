import bcrypt from "bcryptjs";
import fs from "node:fs";
import path from "node:path";
import type { RowDataPacket } from "mysql2/promise";
import { executeSql, queryRows } from "../config/db";
import { env } from "../config/env";
import { slugifyText, stripHtmlTags } from "../utils/crypto";

interface SeedBlogSection {
  id: string;
  heading: string;
  tocSubitems?: string[];
  paragraphs: string[];
  bullets?: string[];
  callout?: { title: string; text: string };
}

interface SeedBlogPost {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  publishedAt: string;
  updatedAt: string;
  readTime: string;
  author: { name: string; role: string; bio: string };
  image: { src: string; alt: string };
  topics: string[];
  featured: boolean;
  highlights: string[];
  sections: SeedBlogSection[];
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function sectionsToHtml(sections: SeedBlogSection[]): string {
  return sections
    .map((sec) => {
      const parts: string[] = [
        `<h2 id="${escapeHtml(sec.id)}">${escapeHtml(sec.heading)}</h2>`,
      ];
      for (const p of sec.paragraphs) {
        parts.push(`<p>${escapeHtml(p)}</p>`);
      }
      if (sec.bullets?.length) {
        parts.push(
          `<ul>${sec.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join("")}</ul>`,
        );
      }
      if (sec.callout) {
        parts.push(
          `<blockquote><p><strong>${escapeHtml(sec.callout.title)}:</strong> ${escapeHtml(sec.callout.text)}</p></blockquote>`,
        );
      }
      return parts.join("\n");
    })
    .join("\n\n");
}

const INITIAL_BLOGS: SeedBlogPost[] = [
  {
    slug: "how-name-love-calculators-turn-two-names-into-a-score",
    title: "How Name Love Calculators Turn Two Names Into a Score",
    excerpt:
      "Ever wondered why Alex + Jamie and Jamie + Alex always return the exact same score? Learn how name normalization, sorting, and hashing work under the hood.",
    category: "Name Games",
    publishedAt: "2026-12-12 09:00:00",
    updatedAt: "2026-12-14 09:00:00",
    readTime: "4 min read",
    author: {
      name: "Ananya Sharma",
      role: "Editorial Contributor",
      bio: "Ananya writes compatibility explainers and playful UX guides at LoveCalculator, focusing on clear mechanics and privacy-first browser tools.",
    },
    image: {
      src: "/images/blog/love-score-guide.jpg",
      alt: "Illustration showing how two entered names convert into a compatibility percentage card",
    },
    topics: [
      "love calculator",
      "name matching",
      "deterministic score",
      "compatibility guide",
    ],
    featured: true,
    highlights: [
      "Both names are lowercased, stripped of accents, and trimmed before matching.",
      "Alphabetical sorting keeps scores identical even when you swap name order.",
      "Relationship modes add mode context so Crush and Friends results feel distinct.",
    ],
    sections: [
      {
        id: "why-consistent-results-matter",
        heading: "1. Why Consistent Results Feel Better",
        paragraphs: [
          "Old-school web calculators often returned a completely random number every time you clicked Calculate. While playful, seeing 92% on the first click and 18% ten seconds later quickly felt disconnected.",
          "LoveCalculator takes a deterministic approach instead: the exact same pair of names in the same relationship mode always produces the same score inside your browser session.",
        ],
      },
      {
        id: "cleaning-and-sorting-names",
        heading: "2. Cleaning & Alphabetical Sorting",
        tocSubitems: [
          "1. Trim Extra Spaces",
          "2. Standardize Case & Accents",
          "3. Sort Both Names Alphabetically",
        ],
        paragraphs: [
          "Before any score is computed, both name fields go through a lightweight cleanup step so formatting differences never change your outcome.",
        ],
        bullets: [
          "Extra leading, trailing, and repeated spaces are removed cleanly.",
          'Uppercase and lowercase letters are standardized (so "ALEX" matches "alex").',
          "Accent marks and diacritics are normalized consistently.",
          "Both cleaned names are sorted alphabetically before building the calculation key.",
        ],
        callout: {
          title: "Key Takeaway",
          text: "Sorting first means entering Alex + Jamie or Jamie + Alex creates the exact same internal pair—so swapping who goes first never changes your score.",
        },
      },
      {
        id: "turning-text-into-a-percentage",
        heading: "3. Turning Text Into a 0–100% Score Band",
        paragraphs: [
          "Once normalized and paired with your selected relationship mode (Love, Crush, Dating, Marriage, or Friends), a repeatable text hash converts the key into an integer from 0 to 100.",
          'That percentage maps to one of four lighthearted compatibility bands—from "A Little Mystery" (0–39%) up to "Made of Magic" (90–100%)—purely for fun and smiles.',
        ],
      },
    ],
  },
  {
    slug: "fire-earth-air-water-zodiac-compatibility-guide",
    title: "Fire, Earth, Air & Water: A Simple Zodiac Compatibility Guide",
    excerpt:
      "Discover how the four classical zodiac elements interact in love and friendship, and why both harmonious and contrasting signs can spark great chemistry.",
    category: "Zodiac Guides",
    publishedAt: "2026-12-10 09:00:00",
    updatedAt: "2026-12-12 09:00:00",
    readTime: "5 min read",
    author: {
      name: "Rohan Verma",
      role: "Astrology & Signs Writer",
      bio: "Rohan explores elemental astrology pairings, zodiac communication habits, and fun star-sign insights for couples and friends.",
    },
    image: {
      src: "/images/blog/zodiac-elements-guide.jpg",
      alt: "Celestial illustration depicting Fire, Earth, Air, and Water zodiac compatibility elements",
    },
    topics: [
      "zodiac compatibility",
      "four elements",
      "astrology pairings",
      "star signs",
    ],
    featured: false,
    highlights: [
      "Fire & Air amplify energy, curiosity, and fast-moving conversation.",
      "Earth & Water build grounded emotional safety, patience, and devotion.",
      "Contrasting elements bring fresh balance when both partners communicate openly.",
    ],
    sections: [
      {
        id: "four-elements-overview",
        heading: "1. Meet the Four Classical Elements",
        paragraphs: [
          "Every one of the twelve zodiac signs belongs to one of four elements: Fire (Aries, Leo, Sagittarius), Earth (Taurus, Virgo, Capricorn), Air (Gemini, Libra, Aquarius), or Water (Cancer, Scorpio, Pisces).",
          "Looking at elements gives a quick, memorable snapshot of how two people express excitement, handle conflict, and show affection.",
        ],
      },
      {
        id: "natural-element-pairings",
        heading: "2. Classic Element Pairings That Flow Easily",
        tocSubitems: [
          "1. Fire + Air Synergy",
          "2. Earth + Water Comfort",
          "3. Same Element Resonance",
        ],
        paragraphs: [
          "Certain element combinations feel effortless right from day one because their natural energy supports the other:",
        ],
        bullets: [
          "Fire + Air: Ideas fuel action—conversations stay lively, spontaneous, and upbeat.",
          "Earth + Water: Loyalty meets intuition—warmth and steady follow-through thrive together.",
          "Same Element Pairs: Shared instincts make communication feel natural and comfortable.",
        ],
        callout: {
          title: "Remember",
          text: 'Contrasting elements like Fire + Water or Earth + Air are not "incompatible"—they simply invite curiosity and balance between different strengths.',
        },
      },
      {
        id: "try-your-zodiac-pair",
        heading: "3. Compare Any Two Signs for Fun",
        paragraphs: [
          "Want to test your own sign alongside a partner, friend, or crush? Visit our Zodiac Compatibility Calculator to explore element harmony, sign vibes, and playful date ideas in seconds.",
        ],
      },
    ],
  },
  {
    slug: "classic-flames-game-rules-and-letter-meanings",
    title: "The Classic FLAMES Game: Rules, Math & Letter Meanings",
    excerpt:
      "Curious how crossing out shared letters in two names lands on Friends, Lovers, Affection, Marriage, Enemies, or Siblings? Here is the full walkthrough.",
    category: "Name Games",
    publishedAt: "2026-12-07 09:00:00",
    updatedAt: "2026-12-10 09:00:00",
    readTime: "4 min read",
    author: {
      name: "Ananya Sharma",
      role: "Editorial Contributor",
      bio: "Ananya writes compatibility explainers and playful UX guides at LoveCalculator, focusing on clear mechanics and privacy-first browser tools.",
    },
    image: {
      src: "/images/blog/flames-game-guide.jpg",
      alt: "Notebook paper editorial illustration featuring F L A M E S letter tiles and paper hearts",
    },
    topics: [
      "flames game",
      "letter cancellation",
      "name compatibility",
      "step-by-step rules",
    ],
    featured: false,
    highlights: [
      "Shared letters between both cleaned names cancel out one pair at a time.",
      "The count of leftover letters becomes your elimination step around F-L-A-M-E-S.",
      "Even if two names share every letter, FLAMES cleanly defaults to a 6-step cycle.",
    ],
    sections: [
      {
        id: "what-flames-stands-for",
        heading: "1. What Each FLAMES Letter Represents",
        tocSubitems: [
          "1. Friends & Lovers",
          "2. Affection & Marriage",
          "3. Enemies & Siblings",
        ],
        paragraphs: [
          "Each letter in the acronym stands for one timeless schoolyard outcome, blending romance, friendship, and lighthearted teasing:",
        ],
        bullets: [
          "F — Friends: Easygoing laughter, loyalty, and natural comfort.",
          "L — Lovers: Classic hearts-fluttering romance and attraction.",
          "A — Affection: Warm kindness, care, and sweet everyday appreciation.",
          "M — Marriage: Long-term harmony and grounded partner energy.",
          "E — Enemies: Spirited banter and playful rivalry that keeps things lively.",
          "S — Siblings: Protective, teasing, family-like closeness.",
        ],
      },
      {
        id: "step-by-step-elimination",
        heading: "2. How Letter Cancellation Works",
        paragraphs: [
          "First, write down both names using letters A through Z. Next, scan for any letter present in both names and cross off one matching letter from each side until no common letters remain.",
          "Count the leftover uncrossed letters from both names combined. Using that count, step clockwise around F-L-A-M-E-S and remove every Nth letter until only one winning letter survives.",
        ],
        callout: {
          title: "Example: Alex & Jamie",
          text: "Shared letters A and E cancel out, leaving L, X, J, M, and I (5 letters total). Stepping by 5 eliminates E, M, S, A, and L in order—leaving F (Friends)!",
        },
      },
    ],
  },
  {
    slug: "fun-date-night-icebreakers-for-couples-and-crushes",
    title: "Lighthearted Icebreakers for Date Night & Friend Groups",
    excerpt:
      "Skip awkward small talk with playful name-score challenges, FLAMES throwbacks, and zodiac trivia you can try together in under two minutes.",
    category: "Love Tips",
    publishedAt: "2026-12-04 09:00:00",
    updatedAt: "2026-12-06 09:00:00",
    readTime: "3 min read",
    author: {
      name: "Meera Kapoor",
      role: "Lifestyle & Features Writer",
      bio: "Meera curates conversation starters, nostalgic schoolyard games, and relaxed date-night ideas for LoveCalculator readers.",
    },
    image: {
      src: "/images/blog/date-night-icebreakers.jpg",
      alt: "Illustration of two coffee cups with heart latte art and playful conversation starter cards",
    },
    topics: [
      "date night ideas",
      "icebreakers",
      "couple games",
      "conversation prompts",
    ],
    featured: false,
    highlights: [
      "Compare Love vs. Friends scores for the same names to spark laughs.",
      "Use Zodiac date-vibe cards as spontaneous weekend activity prompts.",
      "Share playful result cards without installing apps or creating accounts.",
    ],
    sections: [
      {
        id: "why-playful-prompts-work",
        heading: "1. Keep Conversation Light & Curiously Fun",
        paragraphs: [
          "The best icebreakers never feel like interviews. Trying a quick compatibility game together creates an instant shared joke—and gives everyone something easy to react to without pressure.",
        ],
      },
      {
        id: "three-easy-ideas",
        heading: "2. Three Quick Ideas to Try Next Time",
        tocSubitems: [
          "1. Compare Crush vs. Marriage Modes",
          "2. Test Nicknames in FLAMES",
          "3. Vote on Zodiac Date Vibes",
        ],
        paragraphs: [
          "Whether you are on a cozy coffee date or hanging out with your group chat:",
        ],
        bullets: [
          "Try switching modes from Crush to Marriage to compare how the message shifts.",
          "Test a classic FLAMES check using first names vs. nicknames to see if the outcome flips.",
          'Compare two friends’ Zodiac signs and vote on whether their "Ideal Date Vibe" actually fits them.',
        ],
        callout: {
          title: "Just for Fun",
          text: "Remember that every result on LoveCalculator is crafted purely for smiles and conversation—real bonds grow through kindness, humor, and shared time.",
        },
      },
    ],
  },
];

interface SeedPage {
  slug: string;
  routePath: string;
  title: string;
  pageGroup: string;
  seoTitle: string;
  metaDescription: string;
  focusKeyword: string;
  secondaryKeywords: string[];
  includeInSitemap: boolean;
  robotsIndex: boolean;
  priority: number;
  changefreq: string;
  content: {
    heroBadge: string;
    heroHeading: string;
    heroSubheading: string;
    ctaHeading: string;
    ctaDescription: string;
    ctaButtonLabel: string;
    ctaButtonHref: string;
    heroImage: string;
    heroImageAlt: string;
    sections: Array<{ key: string; heading: string; body: string }>;
  };
}

const INITIAL_PAGES: SeedPage[] = [
  {
    slug: "home",
    routePath: "/",
    title: "Home Page",
    pageGroup: "core",
    seoTitle: "Love Calculator by Name | Free Love Percentage Test",
    metaDescription:
      "Try LoveCalculator’s free Love Calculator by Name. Enter two names to get an instant love percentage and a playful match message, just for fun.",
    focusKeyword: "love calculator by name",
    secondaryKeywords: ["love percentage test", "love calculator", "name compatibility"],
    includeInSitemap: true,
    robotsIndex: true,
    priority: 1.0,
    changefreq: "weekly",
    content: {
      heroBadge: "FREE NAME LOVE CALCULATOR",
      heroHeading: "Love Calculator by Name",
      heroSubheading:
        "Enter two names below to calculate an instant love compatibility percentage, ship name, and playful match summary.",
      ctaHeading: "Ready To Test Another Match?",
      ctaDescription:
        "Try our Zodiac Compatibility or classic FLAMES calculator for another playful perspective.",
      ctaButtonLabel: "Try FLAMES Calculator",
      ctaButtonHref: "/flames-calculator/",
      heroImage: "/images/blog/love-score-guide.jpg",
      heroImageAlt: "Love Calculator compatibility score illustration",
      sections: [
        {
          key: "intro",
          heading: "How Our Name Love Calculator Works",
          body: "Your inputs are normalized consistently in the browser so you and a partner always see the same playful percentage.",
        },
      ],
    },
  },
  {
    slug: "calculator",
    routePath: "/calculator/",
    title: "Love Calculator",
    pageGroup: "tools",
    seoTitle: "Love Calculator | LoveCalculator",
    metaDescription:
      "Enter two names in LoveCalculator’s free Love Calculator to get an instant compatibility percentage and playful match message.",
    focusKeyword: "love calculator",
    secondaryKeywords: ["love match calculator", "love score"],
    includeInSitemap: true,
    robotsIndex: true,
    priority: 0.9,
    changefreq: "weekly",
    content: {
      heroBadge: "INSTANT LOVE TEST",
      heroHeading: "Love Calculator",
      heroSubheading:
        "Enter your name and partner name to reveal your compatibility score, personality vibe, and lucky love insights.",
      ctaHeading: "Explore Zodiac Compatibility",
      ctaDescription: "Check how your zodiac signs align across elements and qualities.",
      ctaButtonLabel: "Open Zodiac Calculator",
      ctaButtonHref: "/zodiac-compatibility/",
      heroImage: "/images/blog/love-score-guide.jpg",
      heroImageAlt: "Love Calculator tool preview",
      sections: [],
    },
  },
  {
    slug: "zodiac-compatibility",
    routePath: "/zodiac-compatibility/",
    title: "Zodiac Compatibility",
    pageGroup: "tools",
    seoTitle: "Zodiac Compatibility | LoveCalculator",
    metaDescription:
      "Explore Zodiac Compatibility between two star signs with LoveCalculator.",
    focusKeyword: "zodiac compatibility",
    secondaryKeywords: ["zodiac love match", "star sign compatibility"],
    includeInSitemap: true,
    robotsIndex: true,
    priority: 0.9,
    changefreq: "weekly",
    content: {
      heroBadge: "ASTROLOGY MATCH",
      heroHeading: "Zodiac Compatibility Calculator",
      heroSubheading:
        "Select any two zodiac signs to explore elemental harmony, communication style, and romantic chemistry.",
      ctaHeading: "Play Classic FLAMES",
      ctaDescription: "Try our classic schoolyard FLAMES letter cancellation game.",
      ctaButtonLabel: "Try FLAMES Game",
      ctaButtonHref: "/flames-calculator/",
      heroImage: "/images/blog/zodiac-elements-guide.jpg",
      heroImageAlt: "Zodiac elements compatibility artwork",
      sections: [],
    },
  },
  {
    slug: "flames-calculator",
    routePath: "/flames-calculator/",
    title: "FLAMES Calculator",
    pageGroup: "tools",
    seoTitle: "FLAMES Love Calculator | LoveCalculator",
    metaDescription:
      "Friends, Lovers, Affection, Marriage, Enemies or Siblings. Enter two names and try the classic FLAMES love calculator game.",
    focusKeyword: "flames love calculator",
    secondaryKeywords: ["flames game", "flames calculator"],
    includeInSitemap: true,
    robotsIndex: true,
    priority: 0.9,
    changefreq: "weekly",
    content: {
      heroBadge: "CLASSIC FLAMES LOVE CALCULATOR",
      heroHeading: "FLAMES Love Calculator",
      heroSubheading:
        "Friends, Lovers, Affection, Marriage, Enemies or Siblings. Enter two names and watch the letters eliminate step-by-step.",
      ctaHeading: "Try the Name Love Score",
      ctaDescription: "Get a detailed 0–100% compatibility breakdown and relationship outlook.",
      ctaButtonLabel: "Open Love Calculator",
      ctaButtonHref: "/calculator/",
      heroImage: "/images/blog/flames-game-guide.jpg",
      heroImageAlt: "FLAMES letter game guide artwork",
      sections: [],
    },
  },
  {
    slug: "how-it-works",
    routePath: "/how-it-works/",
    title: "How It Works",
    pageGroup: "editorial",
    seoTitle: "How It Works | LoveCalculator",
    metaDescription:
      "Learn how LoveCalculator cleans two names, compares compatibility modes, explains every love score band, and generates a repeatable love percentage.",
    focusKeyword: "how love calculator works",
    secondaryKeywords: ["love percentage algorithm", "flames rules"],
    includeInSitemap: true,
    robotsIndex: true,
    priority: 0.8,
    changefreq: "monthly",
    content: {
      heroBadge: "BEHIND THE MATCH",
      heroHeading: "How LoveCalculator Works",
      heroSubheading:
        "See how we normalize names, apply classic FLAMES rules, and compare zodiac elements purely inside your browser.",
      ctaHeading: "Ready to Try It Yourself?",
      ctaDescription: "Enter any two names and get your playful match breakdown in seconds.",
      ctaButtonLabel: "Calculate Love Score",
      ctaButtonHref: "/calculator/",
      heroImage: "/images/blog/love-score-guide.jpg",
      heroImageAlt: "How LoveCalculator works diagram",
      sections: [],
    },
  },
  {
    slug: "about-us",
    routePath: "/about-us/",
    title: "About Us",
    pageGroup: "editorial",
    seoTitle: "About Us | LoveCalculator",
    metaDescription:
      "Discover the story, mission, values, and privacy-first design behind LoveCalculator’s free Love, Zodiac, and FLAMES calculators.",
    focusKeyword: "about lovecalculator",
    secondaryKeywords: ["privacy-first love calculator"],
    includeInSitemap: true,
    robotsIndex: true,
    priority: 0.7,
    changefreq: "monthly",
    content: {
      heroBadge: "OUR STORY & MISSION",
      heroHeading: "About LoveCalculator",
      heroSubheading:
        "Built for lighthearted fun, fast privacy-first name matching, and delightful moments with friends and crushes.",
      ctaHeading: "Try Our Free Calculators",
      ctaDescription: "No sign-ups, no tracking—just instant compatibility games.",
      ctaButtonLabel: "Start Calculating",
      ctaButtonHref: "/calculator/",
      heroImage: "/images/blog/date-night-icebreakers.jpg",
      heroImageAlt: "LoveCalculator coffee cups editorial artwork",
      sections: [],
    },
  },
  {
    slug: "blog",
    routePath: "/blog/",
    title: "Blog & Playbook",
    pageGroup: "editorial",
    seoTitle: "LoveCalculator Playbook & Stories | LoveCalculator",
    metaDescription:
      "Lighthearted reads on nostalgic schoolyard games, name-matching fun, sign chemistry, and date-night sparks kept clean, quick, and ad-free.",
    focusKeyword: "love calculator blog",
    secondaryKeywords: ["compatibility guides", "date night icebreakers"],
    includeInSitemap: true,
    robotsIndex: true,
    priority: 0.8,
    changefreq: "weekly",
    content: {
      heroBadge: "EDITORIAL PLAYBOOK",
      heroHeading: "LoveCalculator Playbook & Stories",
      heroSubheading:
        "Lighthearted reads on nostalgic schoolyard games, name-matching fun, sign chemistry, and date-night sparks kept clean, quick, and ad-free.",
      ctaHeading: "Ready To Try A Quick Love Calculator?",
      ctaDescription:
        "Type in a love name pairing, spin up a love generator match, and jump right in—zero ads, zero sign-ups.",
      ctaButtonLabel: "Try the Love Calculator →",
      ctaButtonHref: "/calculator/",
      heroImage: "/images/blog/love-score-guide.jpg",
      heroImageAlt: "LoveCalculator Playbook banner",
      sections: [],
    },
  },
  {
    slug: "faq",
    routePath: "/faq/",
    title: "FAQs",
    pageGroup: "support",
    seoTitle: "Love Calculator FAQs | LoveCalculator",
    metaDescription:
      "Find clear answers about our love calculator by name, score bands, browser privacy, zodiac compatibility, and FLAMES.",
    focusKeyword: "love calculator faq",
    secondaryKeywords: ["love score questions"],
    includeInSitemap: true,
    robotsIndex: true,
    priority: 0.7,
    changefreq: "monthly",
    content: {
      heroBadge: "HELP CENTER",
      heroHeading: "Frequently Asked Questions",
      heroSubheading:
        "Everything you need to know about our Love, Zodiac, and FLAMES calculators and how your browser privacy is protected.",
      ctaHeading: "Still Have a Question?",
      ctaDescription: "Reach out to our team anytime through our contact page.",
      ctaButtonLabel: "Contact Us",
      ctaButtonHref: "/contact-us/",
      heroImage: "/images/blog/love-score-guide.jpg",
      heroImageAlt: "LoveCalculator FAQ help center",
      sections: [],
    },
  },
  {
    slug: "contact-us",
    routePath: "/contact-us/",
    title: "Contact Us",
    pageGroup: "support",
    seoTitle: "Contact Us | LoveCalculator",
    metaDescription:
      "Have feedback about LoveCalculator, spotted a layout issue or want to suggest a playful new feature for our love calculator? Send our team a message and we'll get back to you.",
    focusKeyword: "contact lovecalculator",
    secondaryKeywords: ["lovecalculator feedback"],
    includeInSitemap: true,
    robotsIndex: true,
    priority: 0.6,
    changefreq: "monthly",
    content: {
      heroBadge: "GET IN TOUCH",
      heroHeading: "Contact LoveCalculator",
      heroSubheading:
        "Have feedback, spotted a bug, or want to suggest a playful feature? Drop us a message anytime.",
      ctaHeading: "Explore Our Calculators",
      ctaDescription: "Try our Name Love Calculator, Zodiac Match, or classic FLAMES game.",
      ctaButtonLabel: "Open Calculator",
      ctaButtonHref: "/calculator/",
      heroImage: "/images/blog/date-night-icebreakers.jpg",
      heroImageAlt: "Contact LoveCalculator team",
      sections: [],
    },
  },
  {
    slug: "privacy-policy",
    routePath: "/privacy-policy/",
    title: "Privacy Policy",
    pageGroup: "legal",
    seoTitle: "Privacy Policy | LoveCalculator",
    metaDescription:
      "Learn how LoveCalculator’s free love calculator handles browser inputs, shared result links, and support inquiries.",
    focusKeyword: "lovecalculator privacy policy",
    secondaryKeywords: ["privacy-first calculator"],
    includeInSitemap: true,
    robotsIndex: true,
    priority: 0.4,
    changefreq: "yearly",
    content: {
      heroBadge: "LEGAL & PRIVACY",
      heroHeading: "Privacy Policy",
      heroSubheading:
        "Learn how LoveCalculator handles browser inputs, shared links, and support inquiries.",
      ctaHeading: "",
      ctaDescription: "",
      ctaButtonLabel: "",
      ctaButtonHref: "/",
      heroImage: "/images/blog/love-score-guide.jpg",
      heroImageAlt: "Privacy policy document",
      sections: [],
    },
  },
  {
    slug: "terms-and-conditions",
    routePath: "/terms-and-conditions/",
    title: "Terms and Conditions",
    pageGroup: "legal",
    seoTitle: "Terms and Conditions | LoveCalculator",
    metaDescription:
      "Read the terms for using LoveCalculator’s free love calculator, name compatibility, zodiac, and FLAMES tools.",
    focusKeyword: "lovecalculator terms and conditions",
    secondaryKeywords: ["terms of use"],
    includeInSitemap: true,
    robotsIndex: true,
    priority: 0.4,
    changefreq: "yearly",
    content: {
      heroBadge: "TERMS OF USE",
      heroHeading: "Terms and Conditions",
      heroSubheading:
        "Please read these terms carefully before using LoveCalculator tools and guides.",
      ctaHeading: "",
      ctaDescription: "",
      ctaButtonLabel: "",
      ctaButtonHref: "/",
      heroImage: "/images/blog/love-score-guide.jpg",
      heroImageAlt: "Terms and conditions document",
      sections: [],
    },
  },
  {
    slug: "disclaimer",
    routePath: "/disclaimer/",
    title: "Disclaimer",
    pageGroup: "legal",
    seoTitle: "Disclaimer | LoveCalculator",
    metaDescription:
      "Understand the playful nature of LoveCalculator’s love calculator, compatibility scores, and soulmate predictions, which are designed for entertainment purposes only.",
    focusKeyword: "lovecalculator disclaimer",
    secondaryKeywords: ["entertainment disclaimer"],
    includeInSitemap: true,
    robotsIndex: true,
    priority: 0.4,
    changefreq: "yearly",
    content: {
      heroBadge: "ENTERTAINMENT NOTICE",
      heroHeading: "Disclaimer",
      heroSubheading:
        "Compatibility percentages, zodiac vibes, and FLAMES games on LoveCalculator are created purely for entertainment.",
      ctaHeading: "",
      ctaDescription: "",
      ctaButtonLabel: "",
      ctaButtonHref: "/",
      heroImage: "/images/blog/love-score-guide.jpg",
      heroImageAlt: "Disclaimer notice",
      sections: [],
    },
  },
  {
    slug: "result",
    routePath: "/result/",
    title: "Result Page",
    pageGroup: "tools",
    seoTitle: "Your Love Score Result | LoveCalculator",
    metaDescription:
      "View your LoveCalculator name compatibility percentage and playful match message.",
    focusKeyword: "love score result",
    secondaryKeywords: [],
    includeInSitemap: false,
    robotsIndex: false,
    priority: 0.3,
    changefreq: "monthly",
    content: {
      heroBadge: "RESULT BREAKDOWN",
      heroHeading: "Your Love Compatibility Result",
      heroSubheading: "Generated dynamically for your entered pair of names.",
      ctaHeading: "",
      ctaDescription: "",
      ctaButtonLabel: "",
      ctaButtonHref: "/calculator/",
      heroImage: "/images/blog/love-score-guide.jpg",
      heroImageAlt: "Love compatibility result preview",
      sections: [],
    },
  },
];

const INITIAL_REDIRECTS = [
  { source: "/category/blog/", destination: "/blog/", code: 301 },
  { source: "/blog/category/", destination: "/blog/", code: 301 },
  { source: "/contact/", destination: "/contact-us/", code: 301 },
  { source: "/terms/", destination: "/terms-and-conditions/", code: 301 },
];

const INITIAL_MEDIA = [
  {
    filename: "love-score-guide.jpg",
    originalName: "love-score-guide.jpg",
    fileUrl: "/images/blog/love-score-guide.jpg",
    mimeType: "image/jpeg",
    altText:
      "Illustration showing how two entered names convert into a compatibility percentage card",
  },
  {
    filename: "zodiac-elements-guide.jpg",
    originalName: "zodiac-elements-guide.jpg",
    fileUrl: "/images/blog/zodiac-elements-guide.jpg",
    mimeType: "image/jpeg",
    altText:
      "Celestial illustration depicting Fire, Earth, Air, and Water zodiac compatibility elements",
  },
  {
    filename: "flames-game-guide.jpg",
    originalName: "flames-game-guide.jpg",
    fileUrl: "/images/blog/flames-game-guide.jpg",
    mimeType: "image/jpeg",
    altText:
      "Notebook paper editorial illustration featuring F L A M E S letter tiles and paper hearts",
  },
  {
    filename: "date-night-icebreakers.jpg",
    originalName: "date-night-icebreakers.jpg",
    fileUrl: "/images/blog/date-night-icebreakers.jpg",
    mimeType: "image/jpeg",
    altText:
      "Illustration of two coffee cups with heart latte art and playful conversation starter cards",
  },
];

async function seedAdmin(): Promise<number> {
  const existing = await queryRows<RowDataPacket[]>(
    "SELECT id FROM cms_admins WHERE email = ? LIMIT 1",
    [env.admin.email],
  );
  if (existing.length > 0) {
    return Number(existing[0].id);
  }
  const anyAdmin = await queryRows<RowDataPacket[]>(
    "SELECT id FROM cms_admins ORDER BY id ASC LIMIT 1",
  );
  if (anyAdmin.length > 0) {
    return Number(anyAdmin[0].id);
  }
  const passwordHash = await bcrypt.hash(env.admin.password, 12);
  const res = await executeSql(
    "INSERT INTO cms_admins (email, name, password_hash, role) VALUES (?, ?, ?, 'super_admin')",
    [env.admin.email, "LoveCalculator Admin", passwordHash],
  );
  return res.insertId;
}

async function seedCategoriesAndBlogs(adminId: number): Promise<void> {
  const categoryNames = [
    {
      name: "Name Games",
      slug: "name-games",
      description: "Playful mechanics behind name matching and classic FLAMES games.",
    },
    {
      name: "Zodiac Guides",
      slug: "zodiac-guides",
      description: "Astrology element chemistry, star-sign traits, and compatibility guides.",
    },
    {
      name: "Love Tips",
      slug: "love-tips",
      description: "Conversation starters, icebreakers, and lighthearted couple ideas.",
    },
    {
      name: "Compatibility Guides",
      slug: "compatibility-guides",
      description: "Editorial guides imported and curated for LoveCalculator readers.",
    },
  ];

  for (const cat of categoryNames) {
    await executeSql(
      "INSERT IGNORE INTO cms_blog_categories (name, slug, description) VALUES (?, ?, ?)",
      [cat.name, cat.slug, cat.description],
    );
  }

  const catRows = await queryRows<RowDataPacket[]>(
    "SELECT id, name FROM cms_blog_categories",
  );
  const catMap = new Map<string, number>();
  for (const row of catRows) {
    catMap.set(String(row.name), Number(row.id));
  }

  for (const post of INITIAL_BLOGS) {
    const existing = await queryRows<RowDataPacket[]>(
      "SELECT id FROM cms_blogs WHERE slug = ? LIMIT 1",
      [post.slug],
    );
    let blogId: number;
    if (existing.length > 0) {
      blogId = Number(existing[0].id);
    } else {
      const catId = catMap.get(post.category) ?? null;
      const html = sectionsToHtml(post.sections);
      const seoTitle = `${post.title} | LoveCalculator Blog`;
      const canonicalUrl = `${env.siteUrl}/blog/category/${post.slug}/`;
      const res = await executeSql(
        `INSERT INTO cms_blogs (
          title, slug, excerpt, content_html, highlights_json, sections_json,
          featured_image, featured_image_alt, category_id,
          author_name, author_role, author_bio, read_time, is_featured,
          status, published_at, seo_title, seo_description, focus_keyword,
          canonical_url, og_title, og_description, social_image,
          robots_index, robots_follow, created_by, updated_by, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'published', ?, ?, ?, ?, ?, ?, ?, ?, 1, 1, ?, ?, ?)`,
        [
          post.title,
          post.slug,
          post.excerpt,
          html,
          JSON.stringify(post.highlights),
          JSON.stringify(post.sections),
          post.image.src,
          post.image.alt,
          catId,
          post.author.name,
          post.author.role,
          post.author.bio,
          post.readTime,
          post.featured ? 1 : 0,
          post.publishedAt,
          seoTitle,
          post.excerpt,
          post.topics[0] || "",
          canonicalUrl,
          seoTitle,
          post.excerpt,
          post.image.src,
          adminId,
          adminId,
          post.updatedAt,
        ],
      );
      blogId = res.insertId;
    }

    for (const tagName of post.topics) {
      const tagSlug = slugifyText(tagName);
      if (!tagSlug) continue;
      await executeSql(
        "INSERT IGNORE INTO cms_blog_tags (name, slug) VALUES (?, ?)",
        [tagName, tagSlug],
      );
      const tagRows = await queryRows<RowDataPacket[]>(
        "SELECT id FROM cms_blog_tags WHERE slug = ? LIMIT 1",
        [tagSlug],
      );
      if (tagRows.length > 0) {
        await executeSql(
          "INSERT IGNORE INTO cms_blog_tag_relations (blog_id, tag_id) VALUES (?, ?)",
          [blogId, Number(tagRows[0].id)],
        );
      }
    }
  }

  // Non-destructively archive legacy published WordPress posts into cms_blogs as drafts
  // without altering wp_* tables or overwriting public blogs.
  try {
    const wpPosts = await queryRows<RowDataPacket[]>(`
      SELECT p.ID, p.post_title, p.post_name, p.post_excerpt, p.post_content, p.post_date, p.post_modified
      FROM wp_posts p
      WHERE p.post_type = 'post' AND p.post_status = 'publish' AND p.post_name <> ''
      ORDER BY p.ID ASC
    `);
    const fallbackCatId = catMap.get("Compatibility Guides") ?? null;

    for (const wp of wpPosts) {
      const wpId = Number(wp.ID);
      const alreadyByWpId = await queryRows<RowDataPacket[]>(
        "SELECT id FROM cms_blogs WHERE wp_post_id = ? LIMIT 1",
        [wpId],
      );
      if (alreadyByWpId.length > 0) continue;

      let slug = slugifyText(String(wp.post_name || wp.post_title));
      if (!slug) slug = `legacy-wp-${wpId}`;
      const slugTaken = await queryRows<RowDataPacket[]>(
        "SELECT id FROM cms_blogs WHERE slug = ? LIMIT 1",
        [slug],
      );
      if (slugTaken.length > 0) {
        slug = `${slug}-legacy-${wpId}`;
      }

      const rawContent = String(wp.post_content || "")
        .replace(/<!--\s*\/?wp:[\s\S]*?-->/g, "")
        .trim();
      const plain = stripHtmlTags(rawContent);
      const rawExcerpt = String(wp.post_excerpt || "").trim();
      let rankDesc = "";
      let focusKeyword = "";

      try {
        const metaRows = await queryRows<RowDataPacket[]>(
          "SELECT meta_key, meta_value FROM wp_postmeta WHERE post_id = ? AND meta_key IN ('rank_math_description', 'rank_math_focus_keyword')",
          [wpId],
        );
        for (const m of metaRows) {
          if (m.meta_key === "rank_math_description" && m.meta_value) {
            rankDesc = String(m.meta_value).trim();
          }
          if (m.meta_key === "rank_math_focus_keyword" && m.meta_value) {
            focusKeyword = String(m.meta_value).trim().slice(0, 140);
          }
        }
      } catch {
        // Ignore optional wp_postmeta lookup errors
      }

      const excerpt = (rawExcerpt || rankDesc || plain.slice(0, 180)).trim();
      const title = String(wp.post_title || `Imported Guide ${wpId}`).slice(0, 255);
      const pubDate = wp.post_date ? new Date(wp.post_date) : new Date();
      const wordCount = plain ? plain.split(/\s+/).length : 250;
      const readTime = `${Math.max(2, Math.ceil(wordCount / 220))} min read`;

      await executeSql(
        `INSERT INTO cms_blogs (
          wp_post_id, title, slug, excerpt, content_html, featured_image, featured_image_alt,
          category_id, author_name, author_role, author_bio, read_time, is_featured,
          status, published_at, seo_title, seo_description, focus_keyword,
          canonical_url, og_title, og_description, social_image,
          robots_index, robots_follow, created_by, updated_by
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 'draft', ?, ?, ?, ?, ?, ?, ?, ?, 1, 1, ?, ?)`,
        [
          wpId,
          title,
          slug,
          excerpt,
          rawContent || `<p>${escapeHtml(excerpt)}</p>`,
          "/images/blog/love-score-guide.jpg",
          title,
          fallbackCatId,
          "LoveCalculator Editorial",
          "Editorial Archive",
          "Imported from previous WordPress editorial archive and preserved safely as draft.",
          readTime,
          pubDate,
          `${title} | LoveCalculator Blog`,
          rankDesc || excerpt,
          focusKeyword,
          `${env.siteUrl}/blog/category/${slug}/`,
          `${title} | LoveCalculator Blog`,
          rankDesc || excerpt,
          "/images/blog/love-score-guide.jpg",
          adminId,
          adminId,
        ],
      );
    }
  } catch {
    // No wp_posts table or unreachable; skip safely
  }
}

async function seedPagesAndSeo(adminId: number): Promise<void> {
  for (const page of INITIAL_PAGES) {
    const contentJson = JSON.stringify(page.content);
    await executeSql(
      `INSERT IGNORE INTO cms_pages (
        slug, route_path, title, page_group, status, published_content_json,
        draft_content_json, has_unpublished_changes, updated_by, published_at
      ) VALUES (?, ?, ?, ?, 'published', ?, ?, 0, ?, NOW())`,
      [
        page.slug,
        page.routePath,
        page.title,
        page.pageGroup,
        contentJson,
        contentJson,
        adminId,
      ],
    );

    const canonicalUrl = `${env.siteUrl}${page.routePath}`;
    await executeSql(
      `INSERT IGNORE INTO cms_page_seo (
        page_key, route_path, seo_title, meta_description, focus_keyword,
        secondary_keywords_json, canonical_url, robots_index, robots_follow,
        og_title, og_description, og_image, twitter_title, twitter_description,
        twitter_image, include_in_sitemap, sitemap_priority, sitemap_changefreq
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        page.slug,
        page.routePath,
        page.seoTitle,
        page.metaDescription,
        page.focusKeyword,
        JSON.stringify(page.secondaryKeywords),
        canonicalUrl,
        page.robotsIndex ? 1 : 0,
        page.seoTitle,
        page.metaDescription,
        page.content.heroImage,
        page.seoTitle,
        page.metaDescription,
        page.content.heroImage,
        page.includeInSitemap ? 1 : 0,
        page.priority,
        page.changefreq,
      ],
    );
  }
}

async function seedGlobalSeoAndTech(): Promise<void> {
  const existing = await queryRows<RowDataPacket[]>(
    "SELECT id FROM cms_global_seo_settings WHERE id = 1 LIMIT 1",
  );
  if (existing.length === 0) {
    const orgSchema = {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: "LoveCalculator",
      url: env.siteUrl,
      logo: `${env.siteUrl}/favicon.png`,
      email: "hello@lovecalculatorname.com.co",
    };
    const siteSchema = {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: "LoveCalculator",
      url: env.siteUrl,
    };
    await executeSql(
      `INSERT INTO cms_global_seo_settings (
        id, site_name, default_seo_title, default_meta_description, default_og_image,
        website_logo, favicon, default_robots_index, default_robots_follow,
        canonical_base_url, contact_email, social_links_json,
        organization_schema_json, website_schema_json, robots_txt_extra,
        sitemap_include_blogs, sitemap_include_pages
      ) VALUES (1, ?, ?, ?, ?, ?, ?, 1, 1, ?, ?, ?, ?, ?, ?, 1, 1)`,
      [
        "LoveCalculator",
        "Love Calculator by Name | Free Love Percentage Test",
        "Test your love compatibility instantly with LoveCalculator’s free Love Calculator by Name, Zodiac Compatibility, and FLAMES Calculator—fun, fast, and private.",
        "/images/blog/love-score-guide.jpg",
        "/favicon.png",
        "/favicon.ico",
        env.siteUrl,
        "hello@lovecalculatorname.com.co",
        JSON.stringify({ instagram: "", facebook: "", twitter: "", pinterest: "" }),
        JSON.stringify(orgSchema, null, 2),
        JSON.stringify(siteSchema, null, 2),
        "",
      ],
    );
  }

  for (const r of INITIAL_REDIRECTS) {
    await executeSql(
      "INSERT IGNORE INTO cms_redirects (source_path, destination_path, status_code, is_active) VALUES (?, ?, ?, 1)",
      [r.source, r.destination, r.code],
    );
  }
}

async function seedMediaLibrary(adminId: number): Promise<void> {
  for (const item of INITIAL_MEDIA) {
    let size = 0;
    try {
      const diskPath = path.resolve(
        process.cwd(),
        "public",
        item.fileUrl.replace(/^\//, ""),
      );
      if (fs.existsSync(diskPath)) {
        size = fs.statSync(diskPath).size;
      }
    } catch {
      size = 0;
    }

    await executeSql(
      `INSERT IGNORE INTO cms_media_library (
        filename, original_name, file_url, mime_type, file_size, alt_text, uploaded_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        item.filename,
        item.originalName,
        item.fileUrl,
        item.mimeType,
        size,
        item.altText,
        adminId,
      ],
    );
  }
}

export async function runSeeders(): Promise<{ adminId: number }> {
  const adminId = await seedAdmin();
  await seedCategoriesAndBlogs(adminId);
  await seedPagesAndSeo(adminId);
  await seedGlobalSeoAndTech();
  await seedMediaLibrary(adminId);
  return { adminId };
}
