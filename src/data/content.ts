import type { CalculatorMode } from "@/lib/calculator";

export const CONTAINER_CLASS = "mx-auto max-w-[1216px] px-4 sm:px-6";
export const PRIMARY_BUTTON_BASE_CLASS =
  "min-h-12 items-center justify-center gap-2 rounded-full bg-brand px-6 font-semibold text-white transition hover:bg-brand-hover";
export const PRIMARY_BUTTON_CLASS = `inline-flex ${PRIMARY_BUTTON_BASE_CLASS}`;

// export const NAV_LINKS = [
//   { label: 'Home', href: '/' },
//   { label: 'Calculator', href: '/calculator' },
//   { label: 'How It Works', href: '/how-it-works' },
//   { label: 'About Us', href: '/about' },
//   { label: 'Blog', href: '/blog' },
// ] as const
export const NAV_LINKS = [
  { label: "Home", href: "/" },
  {
    label: "Calculator",
    href: "/calculator",
    children: [
      {
        label: "Zodiac Compatibility Calculator",
        href: "/zodiac-compatibility",
      },
      {
        label: "FLAMES Calculator",
        href: "/flames-calculator",
      },
    ],
  },
  { label: "How It Works", href: "/how-it-works" },
  { label: "About Us", href: "/about-us" },
  { label: "Blog", href: "/blog" },
  { label: "FAQ", href: "/faq" },
  { label: "Contact", href: "/contact" },
] as const;

export const LOVE_SCORE_BANDS = [
  { range: "0-39%", label: "A little mystery" },
  { range: "40-69%", label: "A growing spark" },
  { range: "70-89%", label: "Quite the connection" },
  { range: "90-100%", label: "Made of magic" },
] as const;

export const MODE_BAND_MESSAGES: Record<
  CalculatorMode,
  readonly [string, string, string, string]
> = {
  Love: [
    "A little mystery",
    "A growing spark",
    "Quite the connection",
    "Made of magic",
  ],
  Crush: [
    "Secretly intriguing",
    "Sweet daydream vibes",
    "Butterflies incoming",
    "Total crush magic",
  ],
  Dating: [
    "Just getting started",
    "Fun date chemistry",
    "Serious couple energy",
    "Unstoppable match",
  ],
  Marriage: [
    "A charming surprise",
    "Steadily in sync",
    "Built to last",
    "Forever-after material",
  ],
  Friendship: [
    "An unexpected duo",
    "A friendship in bloom",
    "Better together",
    "Bestie energy",
  ],
};

export const MODE_SECOND_LABELS: Record<CalculatorMode, string> = {
  Love: "Partner Name",
  Crush: "Partner Name",
  Dating: "Partner Name",
  Marriage: "Partner Name",
  Friendship: "Your friend’s name",
};

export const HERO_HIGHLIGHTS = [
  "Free to use",
  "Instant results",
  "Just for fun",
] as const;

export const HOW_IT_WORKS_STEPS = [
  {
    step: "Step 1",
    title: "Enter Your Name",
    text: "Add your name and the name of your partner, crush or soulmate in the love name fields.",
    icon: "users",
  },
  {
    step: "Step 2",
    title: "Calculate Your Love Percentage",
    text: "Hit the calculate button and our love generator matches both names in a flash.",
    icon: "sparkles",
  },
  {
    step: "Step 3",
    title: "Check Your Love Score",
    text: "Get your love percentage instantly, along with a fun message about your match.",
    icon: "heart",
  },
] as const;

export const WHY_USE_FEATURES = [
  {
    title: "Free & Instant Result",
    text: "Get your love percentage in under a second. There is no need to sign up, and it is free to use without wasting time.",
    icon: "bolt",
  },
  {
    title: "Private By Design",
    text: "Every name check runs inside your browser session. We can not share your name or information to anyone.",
    icon: "lock",
  },
  {
    title: "Simple & Clean Design",
    text: "A simple and clean layout that works smoothly on mobile, tablet and desktop, with no clutter to get in the way.",
    icon: "layout",
  },
  {
    title: "Same Result Every Time",
    text: "The same two names always give you the same love percentage, even if you swap their order.",
    icon: "clock",
  },
  {
    title: "Multiple Match Modes",
    text: "Try our love calculator in different match modes like love, crush, dating & more.",
    icon: "layers",
  },
  {
    title: "Made Just For Fun",
    text: "Enjoy playful compatibility messages you can share with your crush, partner or best friend.",
    icon: "shield",
  },
] as const;

export const FORMULA_GUIDE_ITEMS = [
  {
    icon: "clock",
    title: "How is the love calculator by name score worked out?",
    paragraphs: [
      "Initially the love calculator cleans up both names. It caps the word's case, removes accents from characters and strips out additional spaces. It then compares the two names in alphabet order and applies a text formula which is repeatable. This will make any of their 2 names into a continuous love score ranging from 0% to 100%.",
      "Because the names are sorted first, the order you type them in doesn’t matter. Alex & Jamie and Jamie & Alex always give exactly the same love percentage.",
    ],
  },
  {
    icon: "book",
    title:
      "What is the difference between Crush, Dating, Marriage and Friends modes?",
    paragraphs: [
      "When you pick a different mode, the calculator adds it to the calculation along with the two names. Here each type of relationship has a relationship's love percent and a playful message.",
      "Use it to find a new crush or to test the bond with your best friend. All scores are achieved for recreational purposes. It cannot accurately gauge true emotions or accurately forecast the future of a relationship.",
    ],
  },
] as const;

export const RELATED_CALCULATORS: ReadonlyArray<{
  mode?: CalculatorMode;
  title: string;
  description: string;
  href: string;
  icon: "users" | "heart" | "zodiac" | "flame";
}> = [
  {
    mode: "Love",
    title: "Love",
    description:
      "Discover a playful love percentage and see what your names reveal about your connection.",
    href: "/calculator?mode=love",
    icon: "heart",
  },
  {
    mode: "Friendship",
    title: "Friendship",
    description:
      "Check your friendship compatibility and discover the fun connection between two friends.",
    href: "/calculator?mode=friendship",
    icon: "users",
  },
  {
    title: "Zodiac Compatibility",
    description:
      "Explore zodiac signs and discover how well two personalities align astrologically.",
    href: "/zodiac-compatibility",
    icon: "zodiac",
  },
  {
    title: "FLAMES",
    description:
      "Try the classic FLAMES name game and discover your fun relationship result.",
    href: "/flames-calculator",
    icon: "flame",
  },
];

export const ABOUT_FEATURES = [
  {
    title: "Free & Instant",
    text: "Get your love percentage in seconds. There's no sign-up or account to create.",
  },
  {
    title: "Private By Design",
    text: "Your names are processed on your device and are never saved by the love calculator.",
  },
  {
    title: "Made For Everyone",
    text: "Try any two names in any order, in every mode, from crush and dating to marriage and friends.",
  },
] as const;

export const FAQ_ITEMS = [
  {
    question: "Is the love calculator by name accurate?",
    answer:
      "No. Our love calculator is simply FUN! (for entertainment) Creates a playfully named love percentage from two names via a name formula. It cannot make accurate assessments of emotions or foretell the outcome of a relationship.",
  },
  {
    question: "Will I get the same love percentage every time?",
    answer:
      "Yes. So, it’ll always be the same two names that produce the same value, regardless of the order you use. Alex & Jamie and Jamie & Alex have the same score.",
  },
  {
    question: "Does the love calculator save my names?",
    answer:
      "No. The calculator does not save or share your names, but rather works with them in your browser session.",
  },
  {
    question:
      "Can I use the Crush, Dating, Marriage and Friends love calculators?",
    answer:
      "Yes. Any mode can be tested, and any two names tested. All modes are accompanied with a love percentage and funny message suitable for that kind of relationship.",
  },
] as const;

export const FAQ_PAGE_ITEMS = [
  {
    question: "Is the love calculator by name accurate?",
    answer:
      "No. Our love calculator is for fun and entertainment, not an accurate measure of compatibility. Our love generator creates a playful percentage from two names using a repeatable formula, but it cannot gauge true emotions or predict the course of a relationship.",
  },
  {
    question: "Will I get the same love percentage every time?",
    answer:
      "Yes. The same two names in the same mode always produce the same result, regardless of their order. Alex + Jamie gets the same score as Jamie + Alex.",
  },
  {
    question: "Does the love calculator save my names?",
    answer:
      "No. Names you enter in the love name fields are handled in your browser session and are not stored, logged, or shared. No sign-up or account is needed.",
  },
  {
    question:
      "Can I use the Crush, Dating, Marriage and Friends love calculators?",
    answer:
      "Yes. Choose any mode and test any pair of names. Each mode has its own playful love percentage and message, so the same names can get different results in Crush and Friends modes.",
  },
  {
    question: "What does each love score band mean?",
    answer:
      "Scores of 0–39% mean “A Little Mystery”, 40–69% mean “A Growing Spark”, 70–89% mean “Quite the Connection”, and 90–100% mean “Made of Magic”. Think of a 90% result as a true love calculator soulmate score, and enjoy it as a bit of fun—not a prediction.",
  },
  {
    question: "How does the Zodiac Compatibility Calculator work?",
    answer:
      "Select your sign and your partner’s sign. The calculator considers their elements, traits, and ruling planets, then shares playful insights about love, friendship, communication, and understanding. It is a lighthearted compatibility check for the stars.",
  },
  {
    question: "How does the FLAMES Calculator eliminate letters?",
    answer:
      "Matching letters in both names are canceled one pair at a time. The remaining letters are counted around F-L-A-M-E-S, removing one letter at a time until one remains. It is the classic school-notebook game, counted for you in seconds.",
  },
] as const;

export const ZODIAC_RELATED_CALCULATORS = [
  {
    mode: "Love" as const,
    title: "Love",
    heading: "Love Calculator by Name",
    description:
      "Enter two names to get a playful love percentage and see what your love name match says about your connection.",
    buttonLabel: "Try Love Calculator →",
    href: "/calculator?mode=love",
    icon: "heart" as const,
  },
  {
    mode: "Friendship" as const,
    title: "Friendship",
    heading: "Friendship Calculator",
    description:
      "Check your friendship compatibility and see how well two friends match, with a fun result you can share.",
    buttonLabel: "Try Friendship Calculator →",
    href: "/calculator?mode=friendship",
    icon: "users" as const,
  },
  {
    title: "FLAMES",
    heading: "FLAMES Calculator",
    description:
      "Play the classic FLAMES name game and get a fun relationship result, just like a true love calculator soulmate check.",
    buttonLabel: "Try FLAMES Calculator →",
    href: "/flames-calculator",
    icon: "flame" as const,
  },
] as const;

export const ZODIAC_FAQ_ITEMS = [
  {
    question: "How does the zodiac compatibility love calculator work?",
    answer:
      "Select the sign you are and your partner's and then click calculate. It looks at the two signs by element, traces some of their attributes, checks into ruling planets, and displays a fun compatibility score and a brief analysis of compatibility for love, friendship, communication and understanding. There's no account required and only seconds to complete.",
  },
  {
    question: "Which zodiac elements match best in a love calculator?",
    answer:
      "Fire and Air can create each other, Earth and Water can nourish each other. Thanksgiving couples who share an element will feel an easy, natural comfort as well. The options are still there for both of you and you can still make it work, it's more of a love generator for star signs.",
  },
  {
    question: "Can two people with the same zodiac sign be compatible?",
    answer:
      "Yes. Those born under the same sign have the same element and comparable characteristics, making their communications tend to be understood quickly. Can also butt heads over the same weaknesses. Multiply the two numbers by the sign twice on the calculator, and discover a fun outcome for the two signs.",
  },
  {
    question: "Are zodiac compatibility scores serious relationship advice?",
    answer:
      "The Zodiac scores are for fun and entertainment purposes only! They are unable to gauge true emotions or how the relationship will go. If you are a big love calculator fan, you can also check out our calculator by name calculator love soulmate match with your partner's name.",
  },
] as const;

export const FLAMES_FAQ_ITEMS = [
  {
    question: "What does FLAMES stand for in a love calculator?",
    answer:
      "FLAMES stands for Friends, Love, Affection, Marriage, Enemies, and Siblings. Each letter represents a playful love result, and our love calculator shows which result your two names land on.",
  },
  {
    question: "How does the FLAMES letter-elimination rule work?",
    answer:
      "Matching letters in both names are crossed out one pair at a time. Then the remaining letters are counted around F-L-A-M-E-S, removing one letter at a time until only one remains. That letter is your result—the love generator does the counting for you in seconds.",
  },
  {
    question: "Does swapping the two names change my FLAMES outcome?",
    answer:
      "No. The same matching letters cancel in either order, so the remaining count does not change. Alex and Jamie get the same outcome as Jamie and Alex.",
  },
  {
    question: "Is the FLAMES Calculator just for entertainment?",
    answer:
      "Yes. FLAMES is a traditional notebook game meant for fun; it cannot measure true emotions or predict a relationship. Try it as a playful love calculator and share the result with your crush or friends.",
  },
] as const;

export const ABOUT_FAQ_ITEMS = [
  {
    question:
      "What is LoveCalculator and who is this love calculator made for?",
    answer:
      "LoveCalculator is a free love calculator for those who like a namer playful. It was created for crushes, couples, friends, and curious visitors who want a quick laugh, some fun to get them going for the date, or just a bit of nostalgia. Customers can use one of a few love calculators, a zodiac match or old school FLAMES.",
  },
  {
    question:
      "Do I need to sign up or share personal details to use LoveCalculator?",
    answer:
      "No. No account, subscription, or sign-up is needed. It takes just 2 names and the press of the calculate button and you will see your love percentage.",
  },
  {
    question: "Are the love names I enter saved on LoveCalculator servers?",
    answer:
      "No. Your names are only handled during one session of your browser and will never be stored, logged or shared. The love calculator isn't going to remember your names when you're outside of their page.",
  },
  {
    question:
      "Why does the love calculator return the same score when I swap two names?",
    answer:
      "The names are scrubbed and sorted alphabetically prior to creating the score. When they form the pair Alex + Jamie, and the pair Jamie + Alex, they both receive the same result. Easy, fair. Love generator; you don't need to change order for some calculator love.",
  },
] as const;

export const ABOUT_TESTIMONIALS = [
  {
    quote:
      "When testing the love calculator for fun, we tested every car seat name out on trial in a road trip. Easy, fast and very enjoyable.",
    name: "Riya & Arjun",
    tag: "88% • Quite the connection",
  },
  {
    quote:
      "I enjoyed its sheltered and personal generative characteristics as love-making. No ads, no account, just a nice music add I can send to my best friend.",
    name: "Sana K.",
    tag: "Friends Mode • Group chat favorite",
  },
  {
    quote:
      "A little calculator loves with zero stress. It felt like a true love calculator soulmate check without anything serious.",
    name: "Dev M.",
    tag: "Crush Mode • Just for fun",
  },
  {
    quote:
      "We tried this love calculator on date night and got 94%. It's quick, clean and so much fun to play together.",
    name: "Ananya & Kabir",
    tag: "94% • Made of magic",
  },
  {
    quote:
      "I love that we got the same love percentage even after swapping our names. My friends and I tested the whole group chat!",
    name: "Maya R.",
    tag: "Friends Mode • Bestie energy",
  },
] as const;

export const HOW_IT_WORKS_TESTIMONIALS = [
  {
    quote:
      "We tried this love calculator on date night and got 94%. It's quick, clean, and so much fun to play together.",
    name: "Kamal & Kirti",
    tag: "94% • Made of magic",
  },
  {
    quote:
      "I love that we got the same love percentage even after swapping our names. My friends and I tested the whole group chat!",
    name: "Rohit",
    tag: "Friends Mode • Bestie energy",
  },
  {
    quote:
      "No sign-ups, no pop-ups, just a simple and fast love calculator by name. Easily the prettiest one I've used.",
    name: "Tushar",
    tag: "Crush Mode • Verified fan",
  },
  {
    quote:
      "We used the Dating and Marriage modes on our anniversary for a laugh and loved how cute and instant the results felt.",
    name: "Riya & Aarav",
    tag: "88% • Quite the connection",
  },
  {
    quote:
      "Works smoothly on my phone without any clutter. Super fun icebreaker whenever friends hang out together.",
    name: "Noah K.",
    tag: "Dating Mode • Fun date chemistry",
  },
] as const;

export const HOW_IT_WORKS_FAQ_ITEMS = [
  {
    question: "How does the love calculator by name work?",
    answer:
      "You enter two names and pick a mode. The love calculator cleans both names, sorts them alphabetically and turns them into a love percentage from 0% to 100%. It all happens in seconds, and you don't need an account.",
  },
  {
    question: "Why do I get the same love percentage when I swap the names?",
    answer:
      "All names are sorted beforehand, before a score is calculated. A pair of Alex + Jamie and one of Jamie + Alex is the same pair and always yields the same result, and similarly for any other two levels.",
  },
  {
    question: "What does the love calculator do with the names I type?",
    answer:
      "The love name fields contain no capital letters, no accents, and no spaces between the words. No names are saved or shared, only in your browser session.",
  },
  {
    question: "Does the calculator love score change in each mode?",
    answer:
      'Yes. The Crush mode, the Dating mode, the Marriage mode and the Friends mode add the selected mode to the calculation, meaning that the same names might yield a different love percentage in each mode. Each result includes a whimsical message ranging from "A Little Mystery" to a true love calculator soulmate score, "Made of Magic".',
  },
] as const;

export const TESTIMONIALS = [
  {
    quote:
      "We tried this love calculator on date night and got 94%. It's quick, clean and so much fun to play together.",
    name: "Ananya & Kabir",
    tag: "94% • Made of magic",
  },
  {
    quote:
      "I love that we got the same love percentage even after swapping our names. My friends and I tested the whole group chat!",
    name: "Maya R.",
    tag: "Friends Mode • Bestie energy",
  },
  {
    quote:
      "No sign-ups, no pop-ups, just a simple and fast love calculator by name. Easily the prettiest one I've used.",
    name: "Liam T.",
    tag: "Crush Mode • Verified fan",
  },
  {
    quote:
      "We used the Dating and Marriage modes on our anniversary for a laugh and loved how cute and instant the results felt.",
    name: "Riya & Aarav",
    tag: "88% • Quite the connection",
  },
  {
    quote:
      "Works smoothly on my phone without any clutter. Super fun icebreaker whenever friends hang out together.",
    name: "Noah K.",
    tag: "Dating Mode • Fun date chemistry",
  },
] as const;

export const FOOTER_INFO_ITEMS = [
  { label: "FAQ", href: "/faq" },
  { label: "Contact", href: "/contact" },
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Terms & Conditions", href: "/terms" },
  { label: "Disclaimer", href: "/disclaimer" },
] as const;
