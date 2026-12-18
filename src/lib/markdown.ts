export type ParsedSubSection = {
  id: string;
  title: string;
  paragraphs: string[];
};

export type ParsedBlogSection = {
  id: string;
  title: string;
  paragraphs: string[];
  subsections?: ParsedSubSection[];
  keyTakeaway?: string;
  quote?: string;
  tableData?: {
    headers: string[];
    rows: string[][];
  };
};

export const HTML_MARKUP_REGEX =
  /<\/?(h[1-6]|p|div|section|article|main|header|footer|aside|figure|figcaption|blockquote|table|thead|tbody|tr|th|td|ul|ol|li|br|hr|style|head|body|pre|span|strong|b|em|i|a|code)(\s[^>]*)?\/?>/i;

export function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&rsquo;/gi, "’")
    .replace(/&lsquo;/gi, "‘")
    .replace(/&rdquo;/gi, "”")
    .replace(/&ldquo;/gi, "“")
    .replace(/&ndash;/gi, "–")
    .replace(/&mdash;/gi, "—")
    .replace(/&#(\d+);/g, (_m, code) => String.fromCharCode(Number(code)));
}

export function stripCssBlocks(input: string): string {
  let out = input.replace(/@media[^{]*\{[\s\S]*?\}\s*\}/gi, "");
  out = out.replace(/@media[^{]*\{[\s\S]*?\}/gi, "");
  out = out.replace(
    /(^|\n)[ \t]*[.#*@a-zA-Z0-9_-][^{\n]{0,120}\{[^}]*:[^}]*\}[ \t]*(?=\n|$)/g,
    "\n",
  );
  return out;
}

function stripHtmlTagsInlinePreserveEdges(input: string): {
  lead: string;
  text: string;
  trail: string;
} {
  const plain = decodeHtmlEntities(
    input.replace(/<br\s*\/?>/gi, " ").replace(/<[^>]+>/g, ""),
  ).replace(/\s+/g, " ");
  return {
    lead: /^\s/.test(plain) ? " " : "",
    text: plain.trim(),
    trail: /\s$/.test(plain) ? " " : "",
  };
}

function stripHtmlTagsInline(input: string): string {
  return stripHtmlTagsInlinePreserveEdges(input).text;
}

function convertInlineHtml(input: string): string {
  let out = input;
  out = out.replace(
    /<a[^>]*href=["']([^"']*)["'][^>]*>([\s\S]*?)<\/a>/gi,
    (_m, href, label) => {
      const { lead, text, trail } = stripHtmlTagsInlinePreserveEdges(label);
      return text ? `${lead}[${text}](${href.trim()})${trail}` : lead || trail;
    },
  );
  out = out.replace(
    /<(strong|b)[^>]*>\s*<(em|i)[^>]*>([\s\S]*?)<\/\2>\s*<\/\1>/gi,
    (_m, _b, _i, inner) => {
      const { lead, text, trail } = stripHtmlTagsInlinePreserveEdges(inner);
      return text ? `${lead}***${text}***${trail}` : lead || trail;
    },
  );
  out = out.replace(
    /<(em|i)[^>]*>\s*<(strong|b)[^>]*>([\s\S]*?)<\/\2>\s*<\/\1>/gi,
    (_m, _i, _b, inner) => {
      const { lead, text, trail } = stripHtmlTagsInlinePreserveEdges(inner);
      return text ? `${lead}***${text}***${trail}` : lead || trail;
    },
  );
  out = out.replace(
    /<(strong|b)[^>]*>([\s\S]*?)<\/(strong|b)>/gi,
    (_m, _tag, inner) => {
      const { lead, text, trail } = stripHtmlTagsInlinePreserveEdges(inner);
      if (!text) return lead || trail;
      if (/^\[[^\]]+\]\([^)]+\)$/.test(text)) return `${lead}${text}${trail}`;
      return `${lead}**${text}**${trail}`;
    },
  );
  out = out.replace(
    /<(em|i)[^>]*>([\s\S]*?)<\/(em|i)>/gi,
    (_m, _tag, inner) => {
      const { lead, text, trail } = stripHtmlTagsInlinePreserveEdges(inner);
      if (!text) return lead || trail;
      if (/^\[[^\]]+\]\([^)]+\)$/.test(text)) return `${lead}${text}${trail}`;
      return `${lead}*${text}*${trail}`;
    },
  );
  out = out.replace(/<code[^>]*>([\s\S]*?)<\/code>/gi, (_m, inner) => {
    const { lead, text, trail } = stripHtmlTagsInlinePreserveEdges(inner);
    return text ? `${lead}\`${text}\`${trail}` : lead || trail;
  });
  return out;
}

function convertHtmlList(
  innerHtml: string,
  ordered: boolean,
  startAt = 1,
): string {
  const matches = Array.from(innerHtml.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi));
  const rawItems =
    matches.length > 0
      ? matches.map((m) => m[1])
      : innerHtml
          .split(/<li[^>]*>/i)
          .slice(1)
          .map((part) => part.replace(/<\/li>[\s\S]*$/i, ""));

  const blocks: string[] = [];
  let pendingList: string[] = [];
  let itemNum = startAt > 0 ? startAt : 1;

  const flushList = () => {
    if (pendingList.length > 0) {
      blocks.push(pendingList.join("\n"));
      pendingList = [];
    }
  };

  for (const itemHtml of rawItems) {
    const cleaned = decodeHtmlEntities(
      convertInlineHtml(itemHtml.replace(/<br\s*\/?>/gi, " ")).replace(
        /<[^>]+>/g,
        "",
      ),
    )
      .replace(/\s+/g, " ")
      .trim();
    if (!cleaned) continue;

    if (/^#{2,4}\s+/.test(cleaned)) {
      flushList();
      blocks.push(cleaned);
      itemNum = 1;
    } else {
      pendingList.push(ordered ? `${itemNum++}. ${cleaned}` : `- ${cleaned}`);
    }
  }
  flushList();

  return blocks.length > 0 ? `\n\n${blocks.join("\n\n")}\n\n` : "\n\n";
}

export function htmlToMarkdown(html: string): string {
  if (!html.trim()) return "";
  const BR_MARKER = "\u0000BR\u0000";
  let text = html.replace(/\r\n?/g, "\n");

  text = text.replace(/<head[^>]*>[\s\S]*?<\/head>/gi, "");
  text = text.replace(/<style[^>]*>[\s\S]*?<\/style>/gi, "");
  text = text.replace(/<script[^>]*>[\s\S]*?<\/script>/gi, "");
  text = text.replace(/<noscript[^>]*>[\s\S]*?<\/noscript>/gi, "");
  text = text.replace(/<svg[^>]*>[\s\S]*?<\/svg>/gi, "");
  text = text.replace(/<!--[\s\S]*?-->/g, "");
  text = text.replace(/<!DOCTYPE[^>]*>/gi, "");
  text = text.replace(/<\/?(html|body|head|meta|link|title)[^>]*>/gi, "");

  text = stripCssBlocks(text);

  text = text.replace(/<pre[^>]*>([\s\S]*?)<\/pre>/gi, (_m, inner) => {
    const clean = decodeHtmlEntities(inner.replace(/<[^>]+>/g, "")).trim();
    return clean ? `\n\n${clean}\n\n` : "";
  });

  text = text.replace(/<h[12][^>]*>([\s\S]*?)<\/h[12]>/gi, (_m, inner) => {
    const clean = stripHtmlTagsInline(inner);
    return clean ? `\n\n## ${clean}\n\n` : "\n\n";
  });
  text = text.replace(/<h3[^>]*>([\s\S]*?)<\/h3>/gi, (_m, inner) => {
    const clean = stripHtmlTagsInline(inner);
    return clean ? `\n\n### ${clean}\n\n` : "\n\n";
  });
  text = text.replace(/<h[4-6][^>]*>([\s\S]*?)<\/h[4-6]>/gi, (_m, inner) => {
    const clean = stripHtmlTagsInline(inner);
    return clean ? `\n\n#### ${clean}\n\n` : "\n\n";
  });

  text = text.replace(
    /<blockquote[^>]*>([\s\S]*?)<\/blockquote>/gi,
    (_m, inner) => {
      const clean = stripHtmlTagsInline(inner);
      return clean ? `\n\n> Quote: "${clean}"\n\n` : "\n\n";
    },
  );

  text = text.replace(/<table[^>]*>([\s\S]*?)<\/table>/gi, (_m, tableHtml) => {
    const rows = tableHtml.match(/<tr[^>]*>[\s\S]*?<\/tr>/gi) || [];
    if (rows.length === 0) return "";
    let tableMd = "\n\n";
    let isHeader = true;
    for (const r of rows) {
      const cells = (
        r.match(/<(th|td)[^>]*>[\s\S]*?<\/(th|td)>/gi) || []
      ).map((c: string) => stripHtmlTagsInline(c));
      if (cells.length > 0) {
        tableMd += `| ${cells.join(" | ")} |\n`;
        if (isHeader) {
          tableMd += `| ${cells.map(() => "---").join(" | ")} |\n`;
          isHeader = false;
        }
      }
    }
    return tableMd + "\n\n";
  });

  text = text.replace(/<img[^>]*>/gi, (tag) => {
    const srcMatch = tag.match(/src=["']([^"']+)["']/i);
    if (!srcMatch) return "";
    const altMatch = tag.match(/alt=["']([^"']*)["']/i);
    return `\n\n![${altMatch ? altMatch[1] : ""}](${srcMatch[1]})\n\n`;
  });

  text = text.replace(
    /<ol([^>]*)>([\s\S]*?)<\/ol>/gi,
    (_m, attrs, inner) => {
      const startMatch = String(attrs || "").match(/\bstart=["']?(\d+)["']?/i);
      const startAt = startMatch ? parseInt(startMatch[1], 10) : 1;
      return convertHtmlList(inner, true, startAt);
    },
  );
  text = text.replace(/<ul[^>]*>([\s\S]*?)<\/ul>/gi, (_m, inner) =>
    convertHtmlList(inner, false),
  );
  text = text.replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, (_m, inner) => {
    const clean = stripHtmlTagsInline(convertInlineHtml(inner));
    return clean ? `\n- ${clean}` : "";
  });
  text = text.replace(/<\/?(ul|ol)[^>]*>/gi, "\n\n");

  text = convertInlineHtml(text);

  text = text.replace(/<hr[^>]*>/gi, "\n\n---\n\n");
  text = text.replace(/<br\s*\/?>\s*(?:<br\s*\/?>\s*)+/gi, "\n\n");
  text = text.replace(/<br\s*\/?>/gi, BR_MARKER);

  text = text.replace(
    /<\/?(p|div|section|article|main|header|footer|aside|figure|figcaption|dt|dd|address|details|summary|nav|center)[^>]*>/gi,
    "\n\n",
  );
  text = text.replace(/<[^>]+>/g, "");
  text = decodeHtmlEntities(text);

  text = text.replace(/\n[ \t]*\n+/g, "\n\n");
  const chunks = text
    .split(/\n\n+/)
    .map((chunk) => {
      const trimmed = chunk.trim();
      if (!trimmed) return "";
      const isStructuredBlock = /^(#{1,6}\s|[-*]\s|\d+\.\s|\||>|---$)/.test(
        trimmed,
      );
      if (isStructuredBlock) {
        return trimmed
          .split("\n")
          .map((l) => l.trim())
          .filter(Boolean)
          .join("\n");
      }
      return trimmed
        .replace(/[ \t]*\n[ \t]*/g, " ")
        .replace(/[ \t]{2,}/g, " ")
        .trim();
    })
    .filter(Boolean);

  text = chunks
    .join("\n\n")
    .split(BR_MARKER)
    .map((seg) => seg.replace(/^[ \t]+|[ \t]+$/g, ""))
    .join("\n")
    .replace(/\n{3,}/g, "\n\n");

  return text.trim();
}

export function sectionsToMarkdown(sections: ParsedBlogSection[]): string {
  if (!sections || sections.length === 0) return "";
  return sections
    .map((s) => {
      const paras = (s.paragraphs || []).filter(Boolean);
      let out = `## ${s.title}${paras.length > 0 ? `\n\n${paras.join("\n\n")}` : ""}`;
      if (s.subsections && s.subsections.length > 0) {
        for (const sub of s.subsections) {
          const subParas = (sub.paragraphs || []).filter(Boolean);
          out += `\n\n### ${sub.title}${subParas.length > 0 ? `\n\n${subParas.join("\n\n")}` : ""}`;
        }
      }
      if (s.keyTakeaway) out += `\n\n> Key Takeaway: ${s.keyTakeaway}`;
      if (s.quote) out += `\n\n> Quote: ${s.quote}`;
      if (s.tableData && s.tableData.headers?.length) {
        out += `\n\n| ${s.tableData.headers.join(" | ")} |\n| ${s.tableData.headers.map(() => "---").join(" | ")} |\n`;
        for (const row of s.tableData.rows) {
          out += `| ${row.join(" | ")} |\n`;
        }
      }
      return out;
    })
    .join("\n\n");
}

const SINGLE_WORD_HEADINGS = new Set([
  "introduction",
  "conclusion",
  "summary",
  "overview",
  "faq",
  "faqs",
  "benefits",
  "features",
]);

function isTitleCaseHeading(line: string): boolean {
  const words = line.split(/\s+/).filter(Boolean);
  if (words.length === 0 || words.length > 12) return false;
  if (words.length === 1) {
    return SINGLE_WORD_HEADINGS.has(words[0].toLowerCase().replace(/[^a-z]/g, ""));
  }
  const minor = new Set([
    "a",
    "an",
    "the",
    "and",
    "or",
    "of",
    "in",
    "to",
    "for",
    "on",
    "by",
    "vs.",
    "vs",
    "with",
    "as",
    "at",
    "from",
    "into",
  ]);
  let capitalizedCount = 0;
  let significantCount = 0;
  for (let i = 0; i < words.length; i++) {
    const clean = words[i].replace(/^["'“(]+|["'”):?!]+$/g, "");
    if (!clean) continue;
    if (i > 0 && minor.has(clean.toLowerCase())) continue;
    significantCount++;
    if (/^[A-Z0-9]/.test(clean)) capitalizedCount++;
  }
  return significantCount > 0 && capitalizedCount >= Math.ceil(significantCount * 0.75);
}

/**
 * Formats pasted plain-text articles (e.g. Google Docs / Word single-newline dumps)
 * into clean Markdown sections, subheadings, bolded bullets, and separated paragraphs.
 */
export function smartFormatPlainArticleText(raw: string): string {
  const normalized = raw.replace(/\r\n?/g, "\n").trim();
  if (!normalized) return "";
  if (HTML_MARKUP_REGEX.test(normalized) || /^#{1,4}\s+/m.test(normalized)) {
    return normalized;
  }

  const rawLines = normalized.split("\n").map((l) => l.trim());
  const out: string[] = [];
  let expectShortBullets = false;

  for (let i = 0; i < rawLines.length; i++) {
    const line = rawLines[i];
    if (!line) {
      expectShortBullets = false;
      continue;
    }

    const nextLine = rawLines.slice(i + 1).find((l) => Boolean(l)) || "";
    const afterNext =
      rawLines
        .slice(i + 1)
        .filter(Boolean)
        .slice(1)[0] || "";

    // Detect pasted multi-column plain-text table (e.g. after a line ending with ":")
    if (expectShortBullets && line.length <= 36 && !/[.!?]$/.test(line)) {
      const remaining = rawLines.slice(i).filter(Boolean);
      let tableCols = 0;
      let tableRows: string[][] = [];
      for (const candidateCols of [4, 3]) {
        // Count how many consecutive short cell lines appear before the next paragraph/heading (>75 chars or blank)
        let shortRun = 0;
        while (
          shortRun < remaining.length &&
          remaining[shortRun].length <= 68 &&
          !/[.!?]$/.test(remaining[shortRun]) &&
          !/^Step\s+\d+/i.test(remaining[shortRun]) &&
          !/^\d+\.\s+/.test(remaining[shortRun])
        ) {
          shortRun++;
        }
        if (
          shortRun >= candidateCols * 3 &&
          shortRun % candidateCols === 0 &&
          remaining
            .slice(0, candidateCols)
            .every((h) => h.length <= 36 && isTitleCaseHeading(h) || h === "Depth" || h === "Method")
        ) {
          tableCols = candidateCols;
          for (let r = 0; r < shortRun; r += candidateCols) {
            tableRows.push(remaining.slice(r, r + candidateCols));
          }
          break;
        }
      }
      if (tableCols > 0 && tableRows.length >= 3) {
        const headers = tableRows[0];
        const sep = headers.map(() => "---");
        const mdTable = [
          `| ${headers.join(" | ")} |`,
          `| ${sep.join(" | ")} |`,
          ...tableRows.slice(1).map((r) => `| ${r.join(" | ")} |`),
        ].join("\n");
        out.push(mdTable);
        // Advance loop index past consumed table lines
        let consumed = 0;
        const targetCount = tableCols * tableRows.length;
        while (i < rawLines.length && consumed < targetCount) {
          if (rawLines[i]) consumed++;
          i++;
        }
        i -= 1;
        expectShortBullets = false;
        continue;
      }
    }

    // Preserve standalone Markdown image lines
    if (/^!\[[^\]]*\]\([^)]+\)$/.test(line)) {
      expectShortBullets = false;
      out.push(line);
      continue;
    }

    // Numbered FAQ or numbered subheading: "1. Elements" or "1. Is a score accurate?"
    if (/^\d+\.\s+.+/.test(line)) {
      expectShortBullets = line.endsWith(":");
      const afterNum = line.replace(/^\d+\.\s+/, "");
      if (line.endsWith("?") || (afterNum.length <= 55 && !/[.!,;]$/.test(line))) {
        out.push(`### ${line}`);
      } else {
        out.push(line);
      }
      continue;
    }

    // "Step 1: Find Your Sign"
    if (/^Step\s+\d+[:.\-]\s+.+/i.test(line) && line.length <= 85) {
      expectShortBullets = false;
      out.push(`### ${line}`);
      continue;
    }

    // Title-Case Heading with a colon (e.g. "How to Use It: Step-by-Step Guide" — require 2+ words before ":" so "Water: Cancer, Scorpio, Pisces" stays a list item)
    const colonPrefix = line.split(":")[0]?.trim() || "";
    if (
      line.length <= 80 &&
      !line.endsWith(".") &&
      line.includes(":") &&
      colonPrefix.split(/\s+/).length >= 2 &&
      isTitleCaseHeading(line.replace(/:/g, ""))
    ) {
      expectShortBullets = false;
      out.push(`## ${line}`);
      continue;
    }

    // Colon key-value line: "Quick results: You get..." -> "- **Quick results:** You get..."
    const colonMatch = line.match(/^([A-Za-z0-9 &/'’"()-]{2,42}):\s+(.+)$/);
    if (colonMatch && !/^https?$/i.test(colonMatch[1])) {
      expectShortBullets = false;
      out.push(`- **${colonMatch[1].trim()}:** ${colonMatch[2].trim()}`);
      continue;
    }

    // Short list items immediately after a ":" intro line
    if (
      expectShortBullets &&
      line.length <= 68 &&
      !/[.!?]$/.test(line) &&
      !isTitleCaseHeading(line)
    ) {
      out.push(`- ${line}`);
      continue;
    }
    expectShortBullets = false;

    const looksLikeHeading =
      line.length >= 3 &&
      line.length <= 85 &&
      line.split(/\s+/).length <= 12 &&
      !/[.,;:!]$/.test(line) &&
      !line.startsWith("-") &&
      !line.startsWith("*") &&
      !line.startsWith(">") &&
      !line.startsWith("|");

    if (looksLikeHeading && nextLine) {
      if (line.endsWith("?") || isTitleCaseHeading(line)) {
        const nextIsParagraph = nextLine.length > 75 || /[.!?]$/.test(nextLine);
        const nextIsSub = /^\d+\.\s+|^Step\s+\d+/i.test(nextLine) || /^!\[/.test(nextLine);
        if (nextIsParagraph || nextIsSub || line.endsWith("?")) {
          out.push(`## ${line}`);
          continue;
        }
      } else if (
        /^[A-Z]/.test(line) &&
        line.length <= 65 &&
        line.split(/\s+/).length <= 9 &&
        nextLine.length > 50
      ) {
        out.push(`### ${line}`);
        continue;
      } else if (afterNext && line.length < 40 && nextLine.length < 40) {
        out.push(`- ${line}`);
        continue;
      }
    }

    if (line.endsWith(":") || /\bcompare it all\.$/i.test(line)) {
      expectShortBullets = true;
    }
    out.push(line);
  }

  // Group consecutive bullet lines cleanly without extra blank lines between them
  const grouped: string[] = [];
  for (let i = 0; i < out.length; i++) {
    const cur = out[i];
    const prev = grouped[grouped.length - 1];
    if (cur.startsWith("- ") && prev && (prev.startsWith("- ") || prev.includes("\n- "))) {
      grouped[grouped.length - 1] = `${prev}\n${cur}`;
    } else {
      grouped.push(cur);
    }
  }

  return grouped.join("\n\n");
}

export function markdownToSections(text: string): ParsedBlogSection[] {
  if (!text.trim()) return [];
  let mdText = text.replace(/\r\n?/g, "\n");
  if (HTML_MARKUP_REGEX.test(mdText)) {
    mdText = htmlToMarkdown(mdText);
  } else if (!/^#{1,4}\s+/m.test(mdText) && mdText.split("\n").length >= 6) {
    mdText = smartFormatPlainArticleText(mdText);
  }
  mdText = stripCssBlocks(mdText);
  mdText = mdText.replace(/^[ \t]+(#{2,4}\s)/gm, "$1");

  const rawParts = mdText
    .split(/(?=^##\s+)/m)
    .map((p) => p.trim())
    .filter(Boolean);

  if (rawParts.length === 0) return [];
  const sections: ParsedBlogSection[] = [];

  rawParts.forEach((part, idx) => {
    const lines = part.split("\n");
    const firstLine = (lines[0] || "").trim();
    let title = "";
    let bodyText = "";

    if (firstLine.startsWith("## ")) {
      title = firstLine.replace(/^##\s+/, "").trim();
      bodyText = lines.slice(1).join("\n").trim();
    } else {
      title = idx === 0 ? "Introduction" : `Section ${idx + 1}`;
      bodyText = part;
    }

    if (!title && !bodyText) return;

    const subsections: ParsedSubSection[] = [];
    const subParts = bodyText
      .split(/(?=^###\s+)/m)
      .map((s) => s.trim())
      .filter(Boolean);

    const hasLeadingSub = subParts.length > 0 && subParts[0].startsWith("### ");
    const mainSectionBody =
      subParts.length > 0 && !hasLeadingSub ? subParts[0] : "";
    const subStartIdx = hasLeadingSub ? 0 : 1;

    for (let s = subStartIdx; s < subParts.length; s++) {
      const subLines = subParts[s].split("\n");
      const subFirst = (subLines[0] || "").trim();
      const subTitle = subFirst.replace(/^###\s+/, "").trim();
      const subBodyLines = subLines.slice(1).join("\n").trim();
      const subParas = subBodyLines
        .split(/\n\s*\n/)
        .map((p) => p.trim())
        .filter((p) => {
          if (!p) return false;
          return !/^\s*([.#*a-zA-Z0-9_-]+\s*\{|margin:|padding:|font-family:|line-height:)/i.test(
            p,
          );
        });

      if (subTitle) {
        subsections.push({
          id:
            subTitle
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, "-")
              .replace(/(^-|-$)/g, "") || `sub-${s + 1}`,
          title: subTitle,
          paragraphs: subParas.length > 0 ? subParas : [subTitle],
        });
      }
    }

    const paragraphs: string[] = [];
    let keyTakeaway: string | undefined;
    let quote: string | undefined;
    let tableData: { headers: string[]; rows: string[][] } | undefined;

    type MainBlock =
      | { kind: "text"; lines: string[] }
      | { kind: "table"; lines: string[] };
    const mainBlocks: MainBlock[] = [];

    for (const line of mainSectionBody.split("\n")) {
      const tLine = line.trim();
      const isTableRow = tLine.startsWith("|") && tLine.endsWith("|");
      const lastBlock = mainBlocks[mainBlocks.length - 1];
      if (isTableRow) {
        if (lastBlock && lastBlock.kind === "table") {
          lastBlock.lines.push(tLine);
        } else {
          mainBlocks.push({ kind: "table", lines: [tLine] });
        }
      } else {
        if (lastBlock && lastBlock.kind === "text") {
          lastBlock.lines.push(line);
        } else {
          mainBlocks.push({ kind: "text", lines: [line] });
        }
      }
    }

    mainBlocks.forEach((block, bIdx) => {
      if (block.kind === "table") {
        const isTrailingWithNoSubsections =
          bIdx === mainBlocks.length - 1 &&
          subsections.length === 0 &&
          !tableData;
        if (isTrailingWithNoSubsections && block.lines.length >= 2) {
          const headerRow = block.lines[0]
            .split("|")
            .map((c) => c.trim())
            .filter(Boolean);
          const dataRows: string[][] = [];
          for (let r = 1; r < block.lines.length; r++) {
            const cells = block.lines[r]
              .split("|")
              .map((c) => c.trim())
              .filter(Boolean);
            if (cells.length > 0 && !cells.every((c) => /^[-:]+$/.test(c))) {
              dataRows.push(cells);
            }
          }
          if (headerRow.length > 0) {
            tableData = { headers: headerRow, rows: dataRows };
            return;
          }
        }
        paragraphs.push(block.lines.join("\n"));
        return;
      }

      const rawParas = block.lines.join("\n").split(/\n\s*\n/);
      for (const p of rawParas) {
        const cleanP = p.trim();
        if (!cleanP) continue;
        if (
          /^\s*([.#*a-zA-Z0-9_-]+\s*\{|margin:|padding:|font-family:|line-height:)/i.test(
            cleanP,
          )
        ) {
          continue;
        }
        if (cleanP.startsWith("> Key Takeaway:")) {
          keyTakeaway = cleanP.replace(/^>\s*Key Takeaway:\s*/, "").trim();
        } else if (cleanP.startsWith("> Quote:")) {
          quote = cleanP.replace(/^>\s*Quote:\s*/, "").trim();
        } else {
          paragraphs.push(cleanP);
        }
      }
    });

    if (
      paragraphs.length === 0 &&
      subsections.length === 0 &&
      !tableData &&
      !keyTakeaway &&
      !quote
    ) {
      return;
    }

    sections.push({
      id:
        title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, "") || `sec-${idx + 1}`,
      title,
      paragraphs:
        paragraphs.length > 0
          ? paragraphs
          : subsections.length > 0 || tableData || keyTakeaway || quote
            ? []
            : [mainSectionBody || "Overview."],
      subsections: subsections.length > 0 ? subsections : undefined,
      keyTakeaway,
      quote,
      tableData,
    });
  });

  return sections.filter((s) => s.title || s.paragraphs.length > 0);
}

export type DisplayBlogSection = {
  id: string;
  heading: string;
  tocSubitems?: readonly string[];
  paragraphs: readonly string[];
  bullets?: readonly string[];
  subsections?: readonly ParsedSubSection[];
  tableData?: {
    headers: readonly string[];
    rows: readonly (readonly string[])[];
  };
  callout?: {
    title: string;
    text: string;
  };
};

function expandPlainSingleNewlines(paragraphs: readonly string[]): string[] {
  const result: string[] = [];
  for (const raw of paragraphs) {
    const p = (raw || "").trim();
    if (!p) continue;
    const isTable = /^\|.+\|/.test(p);
    const isList = p.split("\n").every((l) => /^([-*]|\d+\.)\s+/.test(l.trim()));
    if (!isTable && !isList && p.includes("\n")) {
      const subBlocks = smartFormatPlainArticleText(p).split(/\n\n+/);
      for (const b of subBlocks) {
        if (b.trim()) result.push(b.trim());
      }
    } else {
      result.push(p);
    }
  }
  return result;
}

/**
 * Ensures stored `sections_json` arrays (including single-section unformatted pastes)
 * always display with clean headings, TOC items, bullets, inline images, and spacing.
 */
export function normalizeSectionsForDisplay(
  rawSections: readonly {
    id: string;
    heading?: string;
    title?: string;
    tocSubitems?: readonly string[];
    paragraphs?: readonly string[];
    bullets?: readonly string[];
    subsections?: readonly ParsedSubSection[];
    tableData?: { headers: readonly string[]; rows: readonly (readonly string[])[] };
    callout?: { title: string; text: string };
  }[],
): DisplayBlogSection[] {
  if (!rawSections || rawSections.length === 0) return [];

  // Detect unformatted single-section dump pasted with single newlines
  const isSingleWallOfText =
    rawSections.length === 1 &&
    !rawSections[0].bullets?.length &&
    !rawSections[0].subsections?.length &&
    (rawSections[0].paragraphs || []).some((p) => p.split("\n").length >= 5);

  if (isSingleWallOfText) {
    const sec = rawSections[0];
    const headingText = (sec.heading || sec.title || "Introduction").trim();
    let combined = (sec.paragraphs || []).join("\n\n").trim();
    const lines = combined.split("\n");
    if (
      lines[0] &&
      lines[0].trim().toLowerCase() === headingText.toLowerCase()
    ) {
      combined = lines.slice(1).join("\n").trim();
    }
    const parsed = markdownToSections(combined);
    if (parsed.length > 1) {
      return parsed.map((p) => ({
        id: p.id,
        heading: p.title,
        tocSubitems: p.subsections?.slice(0, 4).map((s) => s.title),
        paragraphs: p.paragraphs,
        subsections: p.subsections,
        tableData: p.tableData,
        callout: p.keyTakeaway
          ? { title: "Key Takeaway", text: p.keyTakeaway }
          : p.quote
            ? { title: "Note", text: p.quote }
            : undefined,
      }));
    }
  }

  return rawSections.map((sec, idx) => {
    const headingText = (sec.heading || sec.title || `Section ${idx + 1}`).trim();
    const cleanedParas = [...(sec.paragraphs || [])];
    if (cleanedParas[0]) {
      const firstLines = cleanedParas[0].split("\n");
      if (firstLines[0]?.trim().toLowerCase() === headingText.toLowerCase()) {
        cleanedParas[0] = firstLines.slice(1).join("\n").trim();
      }
    }
    return {
      id: sec.id || `section-${idx + 1}`,
      heading: headingText,
      tocSubitems: sec.tocSubitems,
      paragraphs: expandPlainSingleNewlines(cleanedParas),
      bullets: sec.bullets,
      subsections: sec.subsections,
      tableData: sec.tableData,
      callout: sec.callout,
    };
  });
}

/** Validates JSON-LD text or wrapped `<script type="application/ld+json">...</script>`. */
export function parseCustomSchemaText(raw: string): {
  valid: boolean;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  parsed?: Record<string, any>;
  error?: string;
} {
  let trimmed = (raw || "").trim();
  if (!trimmed) return { valid: false, error: "Schema JSON cannot be empty" };
  trimmed = trimmed
    .replace(/^<script[^>]*type=["']application\/ld\+json["'][^>]*>/i, "")
    .replace(/<\/script>$/i, "")
    .trim();

  try {
    const parsed = JSON.parse(trimmed);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return { valid: false, error: "Root JSON value must be an object { ... }" };
    }
    return { valid: true, parsed };
  } catch (err) {
    return {
      valid: false,
      error: err instanceof Error ? err.message : "Invalid JSON syntax",
    };
  }
}
