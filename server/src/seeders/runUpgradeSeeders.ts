import type { RowDataPacket } from "mysql2/promise";
import { executeSql, queryRows } from "../config/db";
import { env } from "../config/env";
import { slugifyText, stripHtmlTags } from "../utils/crypto";

const INITIAL_FAQS: Array<{
  pageKey: string;
  question: string;
  answer: string;
}> = [
  // Home FAQs
  {
    pageKey: "home",
    question: "Is the love calculator by name accurate?",
    answer:
      "No. Our love calculator is simply FUN! (for entertainment) Creates a playfully named love percentage from two names via a name formula. It cannot make accurate assessments of emotions or foretell the outcome of a relationship.",
  },
  {
    pageKey: "home",
    question: "Will I get the same love percentage every time?",
    answer:
      "Yes. So, it’ll always be the same two names that produce the same value, regardless of the order you use. Alex & Jamie and Jamie & Alex have the same score.",
  },
  {
    pageKey: "home",
    question: "Does the love calculator save my names?",
    answer:
      "No. The calculator does not save or share your names, but rather works with them in your browser session.",
  },
  {
    pageKey: "home",
    question:
      "Can I use the Crush, Dating, Marriage and Friends love calculators?",
    answer:
      "Yes. Any mode can be tested, and any two names tested. All modes are accompanied with a love percentage and funny message suitable for that kind of relationship.",
  },
  // FAQ Page
  {
    pageKey: "faq",
    question: "Is the love calculator by name accurate?",
    answer:
      "No. Our love calculator is for fun and entertainment, not an accurate measure of compatibility. Our love generator creates a playful percentage from two names using a repeatable formula, but it cannot gauge true emotions or predict the course of a relationship.",
  },
  {
    pageKey: "faq",
    question: "Will I get the same love percentage every time?",
    answer:
      "Yes. The same two names in the same mode always produce the same result, regardless of their order. Alex + Jamie gets the same score as Jamie + Alex.",
  },
  {
    pageKey: "faq",
    question: "Does the love calculator save my names?",
    answer:
      "No. Names you enter in the love name fields are handled in your browser session and are not stored, logged, or shared. No sign-up or account is needed.",
  },
  {
    pageKey: "faq",
    question:
      "Can I use the Crush, Dating, Marriage and Friends love calculators?",
    answer:
      "Yes. Choose any mode and test any pair of names. Each mode has its own playful love percentage and message, so the same names can get different results in Crush and Friends modes.",
  },
  {
    pageKey: "faq",
    question: "What does each love score band mean?",
    answer:
      "Scores of 0–39% mean “A Little Mystery”, 40–69% mean “A Growing Spark”, 70–89% mean “Quite the Connection”, and 90–100% mean “Made of Magic”. Think of a 90% result as a true love calculator soulmate score, and enjoy it as a bit of fun—not a prediction.",
  },
  {
    pageKey: "faq",
    question: "How does the Zodiac Compatibility Calculator work?",
    answer:
      "Select your sign and your partner’s sign. The calculator considers their elements, traits, and ruling planets, then shares playful insights about love, friendship, communication, and understanding. It is a lighthearted compatibility check for the stars.",
  },
  {
    pageKey: "faq",
    question: "How does the FLAMES Calculator eliminate letters?",
    answer:
      "Matching letters in both names are canceled one pair at a time. The remaining letters are counted around F-L-A-M-E-S, removing one letter at a time until one remains. It is the classic school-notebook game, counted for you in seconds.",
  },
  // About Us FAQs
  {
    pageKey: "about-us",
    question:
      "What is LoveCalculator and who is this love calculator made for?",
    answer:
      "LoveCalculator is a free love calculator for those who like a namer playful. It was created for crushes, couples, friends, and curious visitors who want a quick laugh, some fun to get them going for the date, or just a bit of nostalgia. Customers can use one of a few love calculators, a zodiac match or old school FLAMES.",
  },
  {
    pageKey: "about-us",
    question:
      "Do I need to sign up or share personal details to use LoveCalculator?",
    answer:
      "No. No account, subscription, or sign-up is needed. It takes just 2 names and the press of the calculate button and you will see your love percentage.",
  },
  {
    pageKey: "about-us",
    question: "Are the love names I enter saved on LoveCalculator servers?",
    answer:
      "No. Your names are only handled during one session of your browser and will never be stored, logged or shared. The love calculator isn't going to remember your names when you're outside of their page.",
  },
  {
    pageKey: "about-us",
    question:
      "Why does the love calculator return the same score when I swap two names?",
    answer:
      "The names are scrubbed and sorted alphabetically prior to creating the score. When they form the pair Alex + Jamie, and the pair Jamie + Alex, they both receive the same result. Easy, fair. Love generator; you don't need to change order for some calculator love.",
  },
  // How It Works FAQs
  {
    pageKey: "how-it-works",
    question: "How does the love calculator by name work?",
    answer:
      "You enter two names and pick a mode. The love calculator cleans both names, sorts them alphabetically and turns them into a love percentage from 0% to 100%. It all happens in seconds, and you don't need an account.",
  },
  {
    pageKey: "how-it-works",
    question: "Why do I get the same love percentage when I swap the names?",
    answer:
      "All names are sorted beforehand, before a score is calculated. A pair of Alex + Jamie and one of Jamie + Alex is the same pair and always yields the same result, and similarly for any other two levels.",
  },
  {
    pageKey: "how-it-works",
    question: "What does the love calculator do with the names I type?",
    answer:
      "The love name fields contain no capital letters, no accents, and no spaces between the words. No names are saved or shared, only in your browser session.",
  },
  {
    pageKey: "how-it-works",
    question: "Does the calculator love score change in each mode?",
    answer:
      'Yes. The Crush mode, the Dating mode, the Marriage mode and the Friends mode add the selected mode to the calculation, meaning that the same names might yield a different love percentage in each mode. Each result includes a whimsical message ranging from "A Little Mystery" to a true love calculator soulmate score, "Made of Magic".',
  },
  // Zodiac FAQs
  {
    pageKey: "zodiac-compatibility",
    question: "How does the zodiac compatibility love calculator work?",
    answer:
      "Select the sign you are and your partner's and then click calculate. It looks at the two signs by element, traces some of their attributes, checks into ruling planets, and displays a fun compatibility score and a brief analysis of compatibility for love, friendship, communication and understanding. There's no account required and only seconds to complete.",
  },
  {
    pageKey: "zodiac-compatibility",
    question: "Which zodiac elements match best in a love calculator?",
    answer:
      "Fire and Air can create each other, Earth and Water can nourish each other. Couples who share an element will feel an easy, natural comfort as well. It's more of a love generator for star signs.",
  },
  {
    pageKey: "zodiac-compatibility",
    question: "Can two people with the same zodiac sign be compatible?",
    answer:
      "Yes. Those born under the same sign have the same element and comparable characteristics, making their communications tend to be understood quickly.",
  },
  {
    pageKey: "zodiac-compatibility",
    question: "Are zodiac compatibility scores serious relationship advice?",
    answer:
      "The Zodiac scores are for fun and entertainment purposes only! They are unable to gauge true emotions or how the relationship will go.",
  },
  // FLAMES FAQs
  {
    pageKey: "flames-calculator",
    question: "What does FLAMES stand for in a love calculator?",
    answer:
      "FLAMES stands for Friends, Love, Affection, Marriage, Enemies, and Siblings. Each letter represents a playful love result, and our love calculator shows which result your two names land on.",
  },
  {
    pageKey: "flames-calculator",
    question: "How does the FLAMES letter-elimination rule work?",
    answer:
      "Matching letters in both names are crossed out one pair at a time. Then the remaining letters are counted around F-L-A-M-E-S, removing one letter at a time until only one remains.",
  },
  {
    pageKey: "flames-calculator",
    question: "Does swapping the two names change my FLAMES outcome?",
    answer:
      "No. The same matching letters cancel in either order, so the remaining count does not change. Alex and Jamie get the same outcome as Jamie and Alex.",
  },
  {
    pageKey: "flames-calculator",
    question: "Is the FLAMES Calculator just for entertainment?",
    answer:
      "Yes. FLAMES is a traditional notebook game meant for fun; it cannot measure true emotions or predict a relationship.",
  },
];

const INITIAL_REVIEWS: Array<{
  pageKey: string;
  authorName: string;
  roleOrContext: string;
  quote: string;
}> = [
  // Home testimonials
  {
    pageKey: "home",
    authorName: "Ananya & Kabir",
    roleOrContext: "94% • Made of magic",
    quote:
      "We tried this love calculator on date night and got 94%. It's quick, clean and so much fun to play together.",
  },
  {
    pageKey: "home",
    authorName: "Maya R.",
    roleOrContext: "Friends Mode • Bestie energy",
    quote:
      "I love that we got the same love percentage even after swapping our names. My friends and I tested the whole group chat!",
  },
  {
    pageKey: "home",
    authorName: "Liam T.",
    roleOrContext: "Crush Mode • Verified fan",
    quote:
      "No sign-ups, no pop-ups, just a simple and fast love calculator by name. Easily the prettiest one I've used.",
  },
  {
    pageKey: "home",
    authorName: "Riya & Aarav",
    roleOrContext: "88% • Quite the connection",
    quote:
      "We used the Dating and Marriage modes on our anniversary for a laugh and loved how cute and instant the results felt.",
  },
  {
    pageKey: "home",
    authorName: "Noah K.",
    roleOrContext: "Dating Mode • Fun date chemistry",
    quote:
      "Works smoothly on my phone without any clutter. Super fun icebreaker whenever friends hang out together.",
  },
  // About Us testimonials
  {
    pageKey: "about-us",
    authorName: "Riya & Arjun",
    roleOrContext: "88% • Quite the connection",
    quote:
      "When testing the love calculator for fun, we tested every car seat name out on trial in a road trip. Easy, fast and very enjoyable.",
  },
  {
    pageKey: "about-us",
    authorName: "Sana K.",
    roleOrContext: "Friends Mode • Group chat favorite",
    quote:
      "No ads, no account, just a nice playful tool I can send to my best friend.",
  },
  {
    pageKey: "about-us",
    authorName: "Dev M.",
    roleOrContext: "Crush Mode • Just for fun",
    quote:
      "A little calculator loves with zero stress. It felt like a true love calculator soulmate check without anything serious.",
  },
  // How It Works testimonials
  {
    pageKey: "how-it-works",
    authorName: "Kamal & Kirti",
    roleOrContext: "94% • Made of magic",
    quote:
      "We tried this love calculator on date night and got 94%. It's quick, clean, and so much fun to play together.",
  },
  {
    pageKey: "how-it-works",
    authorName: "Rohit",
    roleOrContext: "Friends Mode • Bestie energy",
    quote:
      "I love that we got the same love percentage even after swapping our names. My friends and I tested the whole group chat!",
  },
  {
    pageKey: "how-it-works",
    authorName: "Tushar",
    roleOrContext: "Crush Mode • Verified fan",
    quote:
      "No sign-ups, no pop-ups, just a simple and fast love calculator by name. Easily the prettiest one I've used.",
  },
];

const LEGACY_3_BLOG_CONFIG: Record<
  number,
  {
    imageSrc: string;
    defaultAlt: string;
    categoryName: string;
    isFeatured: boolean;
  }
> = {
  34: {
    imageSrc: "/images/blog/love-score-guide.jpg",
    defaultAlt: "Love Match Calculator 2026 compatibility guide",
    categoryName: "Name Games",
    isFeatured: true,
  },
  165: {
    imageSrc: "/images/blog/date-night-icebreakers.jpg",
    defaultAlt: "True Love Calculator Soulmate | Check Your Love Match Percentage",
    categoryName: "Love Tips",
    isFeatured: false,
  },
  179: {
    imageSrc: "/images/blog/zodiac-elements-guide.jpg",
    defaultAlt: "Check Compatibility by Love Calculator According to Date of Birth",
    categoryName: "Zodiac Guides",
    isFeatured: false,
  },
};

function cleanWpHtmlContent(rawHtml: string): string {
  return rawHtml
    .replace(/<!--\s*\/?wp:[\s\S]*?-->/g, "")
    .replace(
      /<figure[^>]*>[\s\S]*?wp-content\/uploads\/[\s\S]*?<\/figure>/gi,
      "",
    )
    .replace(
      /<img[^>]*src=["'][^"']*wp-content\/uploads\/[^"']*["'][^>]*>/gi,
      "",
    )
    .replace(/\u00a0|&nbsp;/gi, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function decodeBasicEntities(str: string): string {
  return str
    .replace(/&amp;/gi, "&")
    .replace(/&ndash;/gi, "–")
    .replace(/&mdash;/gi, "—")
    .replace(/&rsquo;/gi, "’")
    .replace(/&quot;/gi, '"')
    .replace(/\u00a0|&nbsp;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

async function publishRequested3LegacyBlogs(): Promise<number> {
  const catRows = await queryRows<RowDataPacket[]>(
    "SELECT id, name FROM cms_blog_categories",
  );
  const catMap = new Map<string, number>();
  for (const r of catRows) {
    catMap.set(String(r.name), Number(r.id));
  }

  let synced = 0;
  try {
    const wpRows = await queryRows<RowDataPacket[]>(
      `SELECT ID, post_title, post_name, post_excerpt, post_content, post_date, post_modified
       FROM wp_posts
       WHERE ID IN (34, 165, 179) AND post_type = 'post'
       ORDER BY ID ASC`,
    );

    for (const wp of wpRows) {
      const wpId = Number(wp.ID);
      const cfg = LEGACY_3_BLOG_CONFIG[wpId];
      if (!cfg) continue;

      const metas = await queryRows<RowDataPacket[]>(
        `SELECT meta_key, meta_value FROM wp_postmeta
         WHERE post_id = ? AND meta_key IN ('rank_math_title', 'rank_math_description', 'rank_math_focus_keyword', '_thumbnail_id')`,
        [wpId],
      );

      let rmTitle = "";
      let rmDesc = "";
      let rmFocus = "";
      let thumbId = 0;
      for (const m of metas) {
        if (m.meta_key === "rank_math_title" && m.meta_value) {
          rmTitle = decodeBasicEntities(String(m.meta_value));
        } else if (m.meta_key === "rank_math_description" && m.meta_value) {
          rmDesc = decodeBasicEntities(String(m.meta_value));
        } else if (m.meta_key === "rank_math_focus_keyword" && m.meta_value) {
          rmFocus = decodeBasicEntities(String(m.meta_value)).slice(0, 140);
        } else if (m.meta_key === "_thumbnail_id" && m.meta_value) {
          thumbId = Number(m.meta_value) || 0;
        }
      }

      let altText = cfg.defaultAlt;
      if (thumbId > 0) {
        const att = await queryRows<RowDataPacket[]>(
          "SELECT post_title FROM wp_posts WHERE ID = ? LIMIT 1",
          [thumbId],
        );
        if (att.length > 0 && att[0].post_title) {
          altText = decodeBasicEntities(String(att[0].post_title)).slice(0, 255);
        }
      }

      const title = decodeBasicEntities(String(wp.post_title));
      const slug = slugifyText(String(wp.post_name || title));
      const cleanHtml = cleanWpHtmlContent(String(wp.post_content || ""));
      const plain = stripHtmlTags(cleanHtml);
      const excerpt = decodeBasicEntities(
        String(wp.post_excerpt || "") || rmDesc || plain.slice(0, 185),
      );
      const seoTitle = rmTitle || `${title} | LoveCalculator Blog`;
      const seoDescription = rmDesc || excerpt;
      const canonicalUrl = `${env.siteUrl}/blog/category/${slug}/`;
      const wordCount = plain ? plain.split(/\s+/).length : 600;
      const readTime = `${Math.max(3, Math.ceil(wordCount / 220))} min read`;
      const categoryId = catMap.get(cfg.categoryName) ?? null;

      await executeSql(
        `UPDATE cms_blogs SET
          title = ?,
          slug = ?,
          excerpt = ?,
          content_html = ?,
          sections_json = NULL,
          featured_image = ?,
          featured_image_alt = ?,
          category_id = ?,
          author_name = 'LoveCalculator Editorial',
          author_role = 'Relationship & SEO Team',
          author_initials = 'LC',
          read_time = ?,
          is_featured = ?,
          status = 'published',
          published_at = ?,
          seo_title = ?,
          seo_description = ?,
          focus_keyword = ?,
          meta_keywords = ?,
          canonical_url = ?,
          og_title = ?,
          og_description = ?,
          social_image = ?,
          robots_index = 1,
          robots_follow = 1,
          schema_type = 'BlogPosting'
        WHERE wp_post_id = ? OR slug = ?`,
        [
          title,
          slug,
          excerpt,
          cleanHtml,
          cfg.imageSrc,
          altText,
          categoryId,
          readTime,
          cfg.isFeatured ? 1 : 0,
          wp.post_date ? new Date(String(wp.post_date)) : new Date(),
          seoTitle,
          seoDescription,
          rmFocus,
          rmFocus,
          canonicalUrl,
          seoTitle,
          seoDescription,
          cfg.imageSrc,
          wpId,
          slug,
        ],
      );

      // Add permanent 301 redirect from legacy WP root URL -> new blog URL
      await executeSql(
        "INSERT IGNORE INTO cms_redirects (source_path, destination_path, status_code, is_active) VALUES (?, ?, 301, 1)",
        [`/${slug}/`, `/blog/category/${slug}/`],
      );

      synced += 1;
    }

    // Keep the 4 initial placeholder blogs safely in cms_blogs as drafts so ONLY the 3 legacy blogs are live
    if (synced === 3) {
      await executeSql(
        "UPDATE cms_blogs SET status = 'draft' WHERE wp_post_id IS NULL",
      );
    }
  } catch {
    // Skip safely if wp_posts unavailable
  }

  return synced;
}

export async function runUpgradeSeeders(): Promise<{
  seededFaqs: number;
  seededReviews: number;
  syncedLegacyBlogs: number;
}> {
  let seededFaqs = 0;
  const [faqCount] = await queryRows<RowDataPacket[]>(
    "SELECT COUNT(*) AS cnt FROM cms_faqs",
  );
  if (Number(faqCount?.cnt || 0) === 0) {
    const orderByPage = new Map<string, number>();
    for (const item of INITIAL_FAQS) {
      const nextOrder = (orderByPage.get(item.pageKey) || 0) + 1;
      orderByPage.set(item.pageKey, nextOrder);
      await executeSql(
        "INSERT INTO cms_faqs (page_key, question, answer, sort_order, is_active) VALUES (?, ?, ?, ?, 1)",
        [item.pageKey, item.question, item.answer, nextOrder],
      );
      seededFaqs += 1;
    }
  }

  let seededReviews = 0;
  const [revCount] = await queryRows<RowDataPacket[]>(
    "SELECT COUNT(*) AS cnt FROM cms_reviews",
  );
  if (Number(revCount?.cnt || 0) === 0) {
    for (const rev of INITIAL_REVIEWS) {
      await executeSql(
        "INSERT INTO cms_reviews (author_name, role_or_context, quote, rating, page_key, status) VALUES (?, ?, ?, 5, ?, 'approved')",
        [rev.authorName, rev.roleOrContext, rev.quote, rev.pageKey],
      );
      seededReviews += 1;
    }
  }

  const syncedLegacyBlogs = await publishRequested3LegacyBlogs();
  return { seededFaqs, seededReviews, syncedLegacyBlogs };
}
