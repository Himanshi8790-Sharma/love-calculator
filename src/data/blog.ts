export type BlogCategory = "Name Games" | "Zodiac Guides" | "Love Tips";

export type BlogAuthor = {
  name: string;
  role: string;
  bio: string;
};

export type BlogArticleSection = {
  id: string;
  heading: string;
  tocSubitems?: readonly string[];
  paragraphs: readonly string[];
  bullets?: readonly string[];
  callout?: {
    title: string;
    text: string;
  };
};

export type BlogPost = {
  slug: string;
  title: string;
  excerpt: string;
  category: BlogCategory;
  publishedAt: string;
  updatedAt: string;
  readTime: string;
  author: BlogAuthor;
  image: {
    src: string;
    alt: string;
  };
  topics: readonly string[];
  featured?: boolean;
  highlights: readonly string[];
  sections: readonly BlogArticleSection[];
};

/* Commented out unused starter authors while using MySQL-published legacy blogs
const AUTHORS: Record<"ananya" | "rohan" | "meera", BlogAuthor> = {
  ananya: {
    name: "Ananya Sharma",
    role: "Editorial Contributor",
    bio: "Ananya writes compatibility explainers and playful UX guides at LoveCalculator, focusing on clear mechanics and privacy-first browser tools.",
  },
  rohan: {
    name: "Rohan Verma",
    role: "Astrology & Signs Writer",
    bio: "Rohan explores elemental astrology pairings, zodiac communication habits, and fun star-sign insights for couples and friends.",
  },
  meera: {
    name: "Meera Kapoor",
    role: "Lifestyle & Features Writer",
    bio: "Meera curates conversation starters, nostalgic schoolyard games, and relaxed date-night ideas for LoveCalculator readers.",
  },
};
*/

export const BLOG_CATEGORIES: readonly BlogCategory[] = [
  "Name Games",
  "Zodiac Guides",
  "Love Tips",
] as const;

export const BLOG_POSTS: readonly BlogPost[] = [
  /* Static starter blogs commented out — only the 3 published MySQL legacy blogs are active:
  {
    slug: "how-name-love-calculators-turn-two-names-into-a-score",
    title: "How Name Love Calculators Turn Two Names Into a Score",
    excerpt:
      "Ever wondered why Alex + Jamie and Jamie + Alex always return the exact same score? Learn how name normalization, sorting, and hashing work under the hood.",
    category: "Name Games",
    publishedAt: "Dec 12, 2026",
    updatedAt: "Dec 14, 2026",
    readTime: "4 min read",
    author: AUTHORS.ananya,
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
    publishedAt: "Dec 10, 2026",
    updatedAt: "Dec 12, 2026",
    readTime: "5 min read",
    author: AUTHORS.rohan,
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
    publishedAt: "Dec 07, 2026",
    updatedAt: "Dec 10, 2026",
    readTime: "4 min read",
    author: AUTHORS.ananya,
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
    publishedAt: "Dec 04, 2026",
    updatedAt: "Dec 06, 2026",
    readTime: "3 min read",
    author: AUTHORS.meera,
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
  */
] as const;

export function getBlogPostBySlug(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((post) => post.slug === slug);
}

export function getRelatedBlogPosts(
  currentSlug: string,
  limit = 3,
): readonly BlogPost[] {
  return BLOG_POSTS.filter((post) => post.slug !== currentSlug).slice(0, limit);
}
