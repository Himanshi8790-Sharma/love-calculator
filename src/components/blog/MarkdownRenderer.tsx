import { normalizeBlogImageUrl } from "@/components/blog/BlogImage";
import Link from "next/link";
import type { ReactNode } from "react";

export function renderInlineMarkdown(text: string): ReactNode {
  if (!text) return null;
  const parts: ReactNode[] = [];
  const tokenRegex =
    /(\*\*\*[^*]+\*\*\*|\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
  let lastIdx = 0;
  let match: RegExpExecArray | null;
  let keyIdx = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIdx) {
      parts.push(text.slice(lastIdx, match.index));
    }
    const tok = match[0];
    if (tok.startsWith("***") && tok.endsWith("***")) {
      parts.push(
        <strong key={keyIdx++}>
          <em>{tok.slice(3, -3)}</em>
        </strong>,
      );
    } else if (tok.startsWith("**") && tok.endsWith("**")) {
      parts.push(<strong key={keyIdx++}>{tok.slice(2, -2)}</strong>);
    } else if (tok.startsWith("*") && tok.endsWith("*")) {
      parts.push(<em key={keyIdx++}>{tok.slice(1, -1)}</em>);
    } else if (tok.startsWith("`") && tok.endsWith("`")) {
      parts.push(
        <code
          key={keyIdx++}
          className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[0.9em] text-brand"
        >
          {tok.slice(1, -1)}
        </code>,
      );
    } else if (tok.startsWith("[")) {
      const linkMatch = tok.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (linkMatch) {
        const [, label, href] = linkMatch;
        if (href.startsWith("/")) {
          parts.push(
            <Link
              key={keyIdx++}
              href={href}
              className="font-semibold text-brand underline underline-offset-2 hover:text-brand-hover"
            >
              {label}
            </Link>,
          );
        } else {
          parts.push(
            <a
              key={keyIdx++}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-brand underline underline-offset-2 hover:text-brand-hover"
            >
              {label}
            </a>,
          );
        }
      } else {
        parts.push(tok);
      }
    }
    lastIdx = tokenRegex.lastIndex;
  }

  if (lastIdx < text.length) {
    parts.push(text.slice(lastIdx));
  }

  return <>{parts}</>;
}

export function renderMarkdownParagraphs(
  paragraphs: readonly string[],
  tableClassName = "w-full border-collapse text-left text-xs sm:text-sm",
) {
  // Expand any embedded standalone image lines or single-line bullet groups mixed into a paragraph
  const expanded: string[] = [];
  for (const rawBlock of paragraphs) {
    const trimmed = (rawBlock || "").trim();
    if (!trimmed) continue;

    if (
      trimmed.includes("![") &&
      trimmed.includes("\n") &&
      !/^\|/.test(trimmed)
    ) {
      for (const part of trimmed.split(/(?=!\[[^\]]*\]\([^)]+\))|(?<=\))(?=\n)/)) {
        const cleanPart = part.trim();
        if (cleanPart) expanded.push(cleanPart);
      }
    } else {
      expanded.push(trimmed);
    }
  }

  return expanded.map((block, idx) => {
    if (!block) return null;

    if (block === "---") {
      return <hr key={idx} className="my-6 border-border-soft" />;
    }

    if (block.startsWith("### ")) {
      return (
        <h3 key={idx} className="mt-6 text-lg font-bold tracking-tight text-ink sm:text-xl">
          {renderInlineMarkdown(block.replace(/^###\s+/, ""))}
        </h3>
      );
    }

    if (block.startsWith("#### ")) {
      return (
        <h4 key={idx} className="mt-4 text-base font-bold text-ink">
          {renderInlineMarkdown(block.replace(/^####\s+/, ""))}
        </h4>
      );
    }

    // Markdown Image ![alt](src)
    const imgMatch = block.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
    if (imgMatch) {
      const safeSrc = normalizeBlogImageUrl(imgMatch[2]);
      return (
        <figure key={idx} className="my-6 overflow-hidden rounded-2xl border border-border-soft bg-surface-tint/40 p-2">
          <img
            src={safeSrc}
            alt={imgMatch[1] || "Article image"}
            loading="lazy"
            className="h-auto max-h-[540px] w-full rounded-xl object-contain"
          />
          {imgMatch[1] && (
            <figcaption className="mt-2 px-2 pb-1 text-center text-xs text-ink-muted">
              {imgMatch[1]}
            </figcaption>
          )}
        </figure>
      );
    }

    // Markdown Table
    const lines = block.split("\n").map((l) => l.trim());
    if (
      lines.length >= 2 &&
      lines.every((l) => l.startsWith("|") && l.endsWith("|"))
    ) {
      const headers = lines[0]
        .split("|")
        .map((c) => c.trim())
        .filter(Boolean);
      const bodyRows = lines
        .slice(1)
        .map((r) =>
          r
            .split("|")
            .map((c) => c.trim())
            .filter(Boolean),
        )
        .filter((cells) => cells.length > 0 && !cells.every((c) => /^[-:]+$/.test(c)));

      return (
        <div
          key={idx}
          className="my-4 overflow-x-auto rounded-2xl border border-border-soft"
        >
          <table className={tableClassName}>
            <thead className="bg-surface-tint text-ink">
              <tr>
                {headers.map((h, i) => (
                  <th
                    key={i}
                    className="border-b border-border-soft px-4 py-2.5 font-bold"
                  >
                    {renderInlineMarkdown(h)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border-soft bg-white">
              {bodyRows.map((row, rIdx) => (
                <tr key={rIdx}>
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} className="px-4 py-2.5 text-ink-muted">
                      {renderInlineMarkdown(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }

    // Unordered list
    if (lines.every((l) => /^[-*]\s+/.test(l))) {
      return (
        <ul key={idx} className="my-3 list-disc space-y-2 pl-5">
          {lines.map((l, i) => (
            <li key={i}>{renderInlineMarkdown(l.replace(/^[-*]\s+/, ""))}</li>
          ))}
        </ul>
      );
    }

    // Ordered list
    if (lines.every((l) => /^\d+\.\s+/.test(l))) {
      return (
        <ol key={idx} className="my-3 list-decimal space-y-2 pl-5">
          {lines.map((l, i) => (
            <li key={i}>
              {renderInlineMarkdown(l.replace(/^\d+\.\s+/, ""))}
            </li>
          ))}
        </ol>
      );
    }

    return (
      <p key={idx} className="leading-7">
        {renderInlineMarkdown(block)}
      </p>
    );
  });
}
