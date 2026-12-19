"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  ArrowLeft,
  Calendar,
  Code2,
  Eye,
  FolderPlus,
  ImagePlus,
  Layers,
  Loader2,
  PenTool,
  Plus,
  Save,
  Send,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import {
  ToastStack,
  type ToastMessage,
} from "@/components/admin/AdminFeedback";
import { MediaPickerModal } from "@/components/admin/MediaPickerModal";
import { SerpPreviewPanel } from "@/components/admin/SerpPreviewPanel";
import { renderMarkdownParagraphs, renderInlineMarkdown } from "@/components/blog/MarkdownRenderer";
import { adminFetch, getCookieValue } from "@/lib/adminApi";
import {
  HTML_MARKUP_REGEX,
  htmlToMarkdown,
  markdownToSections,
  normalizeSectionsForDisplay,
  parseCustomSchemaText,
  sectionsToMarkdown,
  smartFormatPlainArticleText,
  type ParsedBlogSection,
} from "@/lib/markdown";
import {
  isBlogCategoryOrArchivePath,
  resolveBlogCanonicalUrl,
} from "@/lib/seo";

type Category = { id: number; name: string; slug: string; blog_count?: number };
type EditorMode = "full" | "code" | "sections" | "preview";

type BlogFormState = {
  title: string;
  slug: string;
  excerpt: string;
  featuredImage: string;
  featuredImageAlt: string;
  imageCaption: string;
  categoryId: string;
  tags: string[];
  highlightsText: string;
  sections: ParsedBlogSection[];
  authorName: string;
  authorRole: string;
  authorInitials: string;
  authorBio: string;
  readTime: string;
  isFeatured: boolean;
  status: "draft" | "published" | "scheduled";
  publishedAt: string;
  updatedAtLabel: string;
  seoTitle: string;
  seoDescription: string;
  focusKeyword: string;
  metaKeywords: string;
  canonicalUrl: string;
  ogTitle: string;
  ogDescription: string;
  socialImage: string;
  robotsIndex: boolean;
  robotsFollow: boolean;
  schemaType: string;
  schemaCustom: string;
};

function slugify(val: string) {
  return val
    .toLowerCase()
    .trim()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 140);
}

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase() || "")
    .join("");
}

function toDatetimeLocal(raw: unknown): string {
  if (!raw) return "";
  const d = new Date(String(raw));
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function inlineMarkdownToHtml(text: string): string {
  return text
    .replace(/\*\*\*([^*]+)\*\*\*/g, "<strong><em>$1</em></strong>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\*([^*]+)\*/g, "<em>$1</em>")
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
}

function blockMarkdownToHtml(block: string): string {
  const t = block.trim();
  if (!t) return "";
  if (t === "---") return "<hr />";
  if (t.startsWith("#### ")) return `<h4>${inlineMarkdownToHtml(t.slice(5))}</h4>`;
  if (t.startsWith("### ")) return `<h3>${inlineMarkdownToHtml(t.slice(4))}</h3>`;

  const imgMatch = t.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
  if (imgMatch) {
    return `<figure><img src="${imgMatch[2]}" alt="${imgMatch[1]}" />${imgMatch[1] ? `<figcaption>${imgMatch[1]}</figcaption>` : ""}</figure>`;
  }

  const lines = t.split("\n").map((l) => l.trim());
  if (lines.length >= 2 && lines.every((l) => l.startsWith("|") && l.endsWith("|"))) {
    const headers = lines[0].split("|").map((c) => c.trim()).filter(Boolean);
    const rows = lines
      .slice(1)
      .map((r) => r.split("|").map((c) => c.trim()).filter(Boolean))
      .filter((cells) => cells.length > 0 && !cells.every((c) => /^[-:]+$/.test(c)));
    return `<table><thead><tr>${headers.map((h) => `<th>${inlineMarkdownToHtml(h)}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${inlineMarkdownToHtml(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
  }

  if (lines.every((l) => /^[-*]\s+/.test(l))) {
    return `<ul>${lines.map((l) => `<li>${inlineMarkdownToHtml(l.replace(/^[-*]\s+/, ""))}</li>`).join("")}</ul>`;
  }
  if (lines.every((l) => /^\d+\.\s+/.test(l))) {
    return `<ol>${lines.map((l) => `<li>${inlineMarkdownToHtml(l.replace(/^\d+\.\s+/, ""))}</li>`).join("")}</ol>`;
  }

  return `<p>${inlineMarkdownToHtml(t)}</p>`;
}

function sectionsToHtmlForDb(sections: ParsedBlogSection[]): string {
  return sections
    .map((sec) => {
      const blocks: string[] = [
        `<h2 id="${sec.id}">${inlineMarkdownToHtml(sec.title)}</h2>`,
        ...sec.paragraphs.map(blockMarkdownToHtml).filter(Boolean),
      ];
      if (sec.subsections?.length) {
        for (const sub of sec.subsections) {
          blocks.push(`<h3 id="${sub.id}">${inlineMarkdownToHtml(sub.title)}</h3>`);
          blocks.push(...sub.paragraphs.map(blockMarkdownToHtml).filter(Boolean));
        }
      }
      if (sec.tableData && sec.tableData.headers.length > 0) {
        blocks.push(
          `<table><thead><tr>${sec.tableData.headers.map((h) => `<th>${inlineMarkdownToHtml(h)}</th>`).join("")}</tr></thead><tbody>${sec.tableData.rows.map((r) => `<tr>${r.map((c) => `<td>${inlineMarkdownToHtml(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>`,
        );
      }
      if (sec.keyTakeaway) {
        blocks.push(
          `<blockquote><p><strong>Key Takeaway:</strong> ${inlineMarkdownToHtml(sec.keyTakeaway)}</p></blockquote>`,
        );
      }
      if (sec.quote) {
        blocks.push(`<blockquote><p>${inlineMarkdownToHtml(sec.quote)}</p></blockquote>`);
      }
      return blocks.join("\n");
    })
    .join("\n\n");
}

export function BlogEditorView({ blogId }: { blogId?: number }) {
  const router = useRouter();
  const isNew = !blogId;

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const heroUploadRef = useRef<HTMLInputElement>(null);
  const inlineUploadRef = useRef<HTMLInputElement>(null);

  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [slugLocked, setSlugLocked] = useState(!isNew);
  const [editorMode, setEditorMode] = useState<EditorMode>("full");
  const [fullContentText, setFullContentText] = useState(
    `## 1. Introduction\n\nWrite your article introduction here. You can paste formatted HTML or Markdown directly.\n\n## 2. How Compatibility Scoring Works\n\nExplain name cleanup, letter matching, or zodiac chemistry clearly.\n\n> Key Takeaway: Names are trimmed, standardized cleanly, and paired consistently so both orders produce the exact same match result.\n\n| Feature | Love Calculator | FLAMES Game |\n| :--- | :--- | :--- |\n| Output Style | 0–100% Score & Vibes | F-L-A-M-E-S Letters |\n| Best Use | Couple Compatibility | Party & Friend Laughs |`,
  );

  const [newTagInput, setNewTagInput] = useState("");
  const [inlineAddCatOpen, setInlineAddCatOpen] = useState(false);
  const [quickCatName, setQuickCatName] = useState("");
  const [uploadingHero, setUploadingHero] = useState(false);
  const [uploadingInline, setUploadingInline] = useState(false);
  const [pickerTarget, setPickerTarget] = useState<"featured" | "social" | null>(
    null,
  );
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const [form, setForm] = useState<BlogFormState>({
    title: "",
    slug: "",
    excerpt: "",
    featuredImage: "/images/blog/love-score-guide.jpg",
    featuredImageAlt: "",
    imageCaption: "",
    categoryId: "",
    tags: ["love calculator", "name matching"],
    highlightsText: "",
    sections: [],
    authorName: "Ananya Sharma",
    authorRole: "Editorial Contributor",
    authorInitials: "AS",
    authorBio: "",
    readTime: "",
    isFeatured: false,
    status: "draft",
    publishedAt: "",
    updatedAtLabel: new Date().toLocaleDateString("en-US", {
      month: "short",
      day: "2-digit",
      year: "numeric",
    }),
    seoTitle: "",
    seoDescription: "",
    focusKeyword: "",
    metaKeywords: "love calculator, name compatibility",
    canonicalUrl: "",
    ogTitle: "",
    ogDescription: "",
    socialImage: "",
    robotsIndex: true,
    robotsFollow: true,
    schemaType: "BlogPosting",
    schemaCustom: "",
  });

  function notify(type: ToastMessage["type"], text: string) {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, type, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }

  useEffect(() => {
    async function load() {
      try {
        const catRes = await adminFetch<{ categories: Category[] }>(
          "/api/blogs/categories",
        );
        setCategories(catRes.categories);

        if (blogId) {
          const res = await adminFetch<{ blog: Record<string, unknown> }>(
            `/api/blogs/${blogId}`,
          );
          const b = res.blog;
          const loadedSections = Array.isArray(b.sections)
            ? (b.sections as ParsedBlogSection[])
            : [];
          const rawHtml = String(b.content_html || "");

          if (loadedSections.length > 0) {
            const normalizedLoaded = normalizeSectionsForDisplay(
              loadedSections as unknown as Array<{
                id: string;
                heading?: string;
                title?: string;
                paragraphs?: string[];
                bullets?: string[];
                subsections?: ParsedBlogSection["subsections"];
                tableData?: ParsedBlogSection["tableData"];
                callout?: { title: string; text: string };
              }>,
            );
            const mapped: ParsedBlogSection[] = normalizedLoaded.map((s) => ({
              id: s.id,
              title: s.heading,
              paragraphs: [
                ...s.paragraphs,
                ...(s.bullets || []).map((bullet) => `- ${bullet}`),
              ],
              subsections: s.subsections ? [...s.subsections] : undefined,
              tableData: s.tableData
                ? {
                    headers: [...s.tableData.headers],
                    rows: s.tableData.rows.map((r) => [...r]),
                  }
                : undefined,
              quote: s.callout?.text,
            }));
            setFullContentText(sectionsToMarkdown(mapped));
          } else if (rawHtml) {
            setFullContentText(
              HTML_MARKUP_REGEX.test(rawHtml) ? htmlToMarkdown(rawHtml) : rawHtml,
            );
          }

          setForm({
            title: String(b.title || ""),
            slug: String(b.slug || ""),
            excerpt: String(b.excerpt || ""),
            featuredImage: String(
              b.featured_image || "/images/blog/love-score-guide.jpg",
            ),
            featuredImageAlt: String(b.featured_image_alt || ""),
            imageCaption: String(b.image_caption || ""),
            categoryId: b.category_id ? String(b.category_id) : "",
            tags: Array.isArray(b.tags) ? (b.tags as string[]) : [],
            highlightsText: Array.isArray(b.highlights)
              ? (b.highlights as string[]).join("\n")
              : "",
            sections: loadedSections,
            authorName: String(b.author_name || "LoveCalculator Editorial"),
            authorRole: String(b.author_role || ""),
            authorInitials: String(
              b.author_initials ||
                getInitials(String(b.author_name || "LC")),
            ),
            authorBio: String(b.author_bio || ""),
            readTime: String(b.read_time || ""),
            isFeatured: Boolean(b.is_featured),
            status: (b.status as BlogFormState["status"]) || "draft",
            publishedAt: toDatetimeLocal(b.published_at),
            updatedAtLabel: b.updated_at
              ? new Date(String(b.updated_at)).toLocaleDateString("en-US", {
                  month: "short",
                  day: "2-digit",
                  year: "numeric",
                })
              : "",
            seoTitle: String(b.seo_title || ""),
            seoDescription: String(b.seo_description || ""),
            focusKeyword: String(b.focus_keyword || ""),
            metaKeywords: String(b.meta_keywords || ""),
            canonicalUrl: String(b.canonical_url || ""),
            ogTitle: String(b.og_title || ""),
            ogDescription: String(b.og_description || ""),
            socialImage: String(b.social_image || ""),
            robotsIndex: b.robots_index !== false,
            robotsFollow: b.robots_follow !== false,
            schemaType: String(b.schema_type || "BlogPosting"),
            schemaCustom: String(b.schema_custom_json || ""),
          });
        } else if (catRes.categories.length > 0) {
          setForm((prev) => ({
            ...prev,
            categoryId: String(catRes.categories[0].id),
          }));
        }
      } catch (err) {
        notify(
          "error",
          err instanceof Error ? err.message : "Failed to load blog editor",
        );
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, [blogId]);

  function insertAtCursor(before: string, after = "", defaultText = "") {
    const textarea = textareaRef.current;
    if (!textarea) {
      setFullContentText((prev) => `${prev}\n\n${before}${defaultText}${after}`);
      return;
    }
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const sel = fullContentText.substring(start, end) || defaultText;
    const replacement = `${before}${sel}${after}`;
    const newText =
      fullContentText.substring(0, start) +
      replacement +
      fullContentText.substring(end);
    setFullContentText(newText);
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(
        start + before.length,
        start + before.length + sel.length,
      );
    }, 0);
  }

  function insertLink() {
    const textarea = textareaRef.current;
    const start = textarea?.selectionStart || 0;
    const end = textarea?.selectionEnd || 0;
    const sel = fullContentText.substring(start, end) || "Love Calculator";
    const url = window.prompt(
      "Enter link URL (e.g. /calculator/ or https://lovecalculatorname.com.co/):",
      "/calculator/",
    );
    if (url) {
      insertAtCursor(`[${sel}](`, ")", url.trim());
    }
  }

  function insertTable() {
    insertAtCursor(
      `\n\n| Factor | Description | Impact |\n| :--- | :--- | :--- |\n| Letter Balance | Normalized shared letters | Core Match |\n| Mode Context | Romantic vs. Friends | Playful Verdict |\n\n`,
      "",
      "",
    );
  }

  async function uploadImageFile(file: File, target: "hero" | "inline") {
    if (target === "hero") setUploadingHero(true);
    else setUploadingInline(true);

    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("altText", file.name.replace(/\.[^.]+$/, ""));
      const res = await fetch("/api/media/upload", {
        method: "POST",
        headers: { "x-csrf-token": getCookieValue("lc_admin_csrf") },
        credentials: "include",
        body: fd,
      });
      const data = (await res.json()) as {
        media?: { file_url: string; alt_text?: string };
        error?: string;
      };
      if (!res.ok || !data.media) {
        throw new Error(data.error || "Upload failed");
      }
      if (target === "hero") {
        setForm((p) => ({
          ...p,
          featuredImage: data.media!.file_url,
          socialImage: p.socialImage || data.media!.file_url,
        }));
        notify("success", "Hero image uploaded!");
      } else {
        const alt = file.name.replace(/\.[^.]+$/, "").replace(/[-_]/g, " ");
        insertAtCursor(`\n\n![${alt}](`, ")\n\n", data.media.file_url);
        notify("success", "Image uploaded & inserted into article!");
      }
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploadingHero(false);
      setUploadingInline(false);
    }
  }

  async function quickAddCategory() {
    if (!quickCatName.trim()) return;
    try {
      const created = await adminFetch<{ id: number; name: string; slug: string }>(
        "/api/blogs/categories",
        {
          method: "POST",
          body: JSON.stringify({ name: quickCatName.trim() }),
        },
      );
      setCategories((prev) => [...prev, created]);
      setForm((prev) => ({ ...prev, categoryId: String(created.id) }));
      setQuickCatName("");
      setInlineAddCatOpen(false);
      notify("success", `Category "${created.name}" created & selected.`);
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Failed to add");
    }
  }

  function addTag(raw: string) {
    const clean = raw.trim().replace(/^#/, "");
    if (!clean) return;
    if (!form.tags.includes(clean)) {
      setForm((p) => ({ ...p, tags: [...p.tags, clean] }));
    }
    setNewTagInput("");
  }

  async function submitBlog(overrideStatus?: BlogFormState["status"]) {
    if (!form.title.trim() || !form.slug.trim()) {
      notify("error", "Article title and URL slug are required.");
      return;
    }

    if (form.canonicalUrl.trim() && isBlogCategoryOrArchivePath(form.canonicalUrl)) {
      notify(
        "error",
        "Canonical URL must point to this article's URL (e.g. /blog/category/your-slug/), not a category or listing URL.",
      );
      return;
    }

    if (form.schemaCustom.trim()) {
      const check = parseCustomSchemaText(form.schemaCustom);
      if (!check.valid) {
        notify("error", `Invalid Custom Schema JSON-LD: ${check.error}`);
        return;
      }
      if (check.parsed && check.parsed["@type"] === "FAQPage") {
        const entities = check.parsed.mainEntity;
        const validCount = Array.isArray(entities)
          ? entities.filter((item) => {
              if (!item || typeof item !== "object") return false;
              const q = item as Record<string, unknown>;
              const acc = q.acceptedAnswer as Record<string, unknown> | undefined;
              return (
                q["@type"] === "Question" &&
                typeof q.name === "string" &&
                q.name.trim().length > 0 &&
                acc &&
                typeof acc.text === "string" &&
                acc.text.trim().length > 0
              );
            }).length
          : 0;
        if (validCount === 0) {
          notify(
            "error",
            "FAQPage JSON-LD must include a non-empty mainEntity array with Question (name) and acceptedAnswer (text) entries.",
          );
          return;
        }
      }
    }

    const finalSections =
      editorMode === "sections"
        ? form.sections
        : markdownToSections(fullContentText);

    if (finalSections.length === 0) {
      notify("error", "Please enter article body content before saving.");
      return;
    }

    const contentHtml = sectionsToHtmlForDb(finalSections);

    setSaving(true);
    try {
      const nextStatus = overrideStatus || form.status;
      const payload = {
        title: form.title,
        slug: form.slug,
        excerpt: form.excerpt,
        contentHtml,
        sections: finalSections.map((s) => ({
          id: s.id,
          heading: s.title,
          paragraphs: s.paragraphs,
          ...(s.subsections && s.subsections.length > 0
            ? { subsections: s.subsections }
            : {}),
          ...(s.tableData ? { tableData: s.tableData } : {}),
          ...(s.quote ? { callout: { title: "Note", text: s.quote } } : {}),
          ...(s.keyTakeaway
            ? { callout: { title: "Key Takeaway", text: s.keyTakeaway } }
            : {}),
        })),
        highlights: form.highlightsText
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        featuredImage: form.featuredImage,
        featuredImageAlt: form.featuredImageAlt,
        imageCaption: form.imageCaption,
        categoryId: form.categoryId ? Number(form.categoryId) : null,
        tags: form.tags,
        authorName: form.authorName,
        authorRole: form.authorRole,
        authorInitials: form.authorInitials,
        authorBio: form.authorBio,
        readTime: form.readTime,
        isFeatured: form.isFeatured,
        status: nextStatus,
        publishedAt: form.publishedAt || null,
        seoTitle: form.seoTitle,
        seoDescription: form.seoDescription,
        focusKeyword: form.focusKeyword,
        metaKeywords: form.metaKeywords,
        canonicalUrl: form.canonicalUrl,
        ogTitle: form.ogTitle,
        ogDescription: form.ogDescription,
        socialImage: form.socialImage,
        robotsIndex: form.robotsIndex,
        robotsFollow: form.robotsFollow,
        schemaType: form.schemaType,
        schemaCustom: form.schemaCustom,
      };

      if (isNew) {
        const res = await adminFetch<{ id: number; slug: string }>(
          "/api/blogs",
          { method: "POST", body: JSON.stringify(payload) },
        );
        notify("success", `Article created (${nextStatus}).`);
        router.replace(`/admin/blogs/${res.id}/`);
      } else {
        await adminFetch(`/api/blogs/${blogId}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        setForm((prev) => ({ ...prev, status: nextStatus }));
        notify("success", `Article & SEO saved (${nextStatus}).`);
      }
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Failed to save blog");
    } finally {
      setSaving(false);
    }
  }

  function handleFormSubmit(e: FormEvent) {
    e.preventDefault();
    void submitBlog();
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-slate-500">
        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
        Loading article studio...
      </div>
    );
  }

  const detectedSections = markdownToSections(fullContentText);
  const wordCount = fullContentText.trim().split(/\s+/).filter(Boolean).length;
  const currentCatName =
    categories.find((c) => String(c.id) === form.categoryId)?.name ||
    "Compatibility Guides";
  const effectiveCanonical = resolveBlogCanonicalUrl(
    form.slug || "article-slug",
    form.canonicalUrl,
  );
  const robotsValue = `${form.robotsIndex ? "index" : "noindex"}, ${
    form.robotsFollow ? "follow" : "nofollow"
  }`;

  return (
    <form onSubmit={handleFormSubmit} className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/blogs/"
            className="rounded-xl border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              {isNew ? "Create New Blog Article" : `Edit Article: ${form.title}`}
            </h1>
            <p className="text-xs text-slate-500">
              Live URL: /blog/category/{form.slug || "article-slug"}/
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={saving}
            onClick={() => void submitBlog("draft")}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            Save Draft
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => void submitBlog("published")}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-xs hover:bg-indigo-700 disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
            {saving ? "Saving..." : "Publish Article & SEO"}
          </button>
        </div>
      </div>

      {/* SECTION 1: BASIC INFORMATION */}
      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
        <h2 className="text-base font-bold text-slate-900">
          1. Basic Article Information
        </h2>

        <div className="grid gap-4 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Article Title *
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => {
                const t = e.target.value;
                setForm((p) => {
                  const nextSlug = slugLocked ? p.slug : slugify(t);
                  const prevDefault = p.slug
                    ? `https://lovecalculatorname.com.co/blog/category/${p.slug}/`
                    : "";
                  const keepSyncedCanonical =
                    p.canonicalUrl && p.canonicalUrl === prevDefault
                      ? nextSlug
                        ? `https://lovecalculatorname.com.co/blog/category/${nextSlug}/`
                        : ""
                      : p.canonicalUrl;
                  return {
                    ...p,
                    title: t,
                    slug: nextSlug,
                    canonicalUrl: keepSyncedCanonical,
                  };
                });
              }}
              placeholder="e.g. How Name Love Calculators Turn Two Names Into a Score"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              URL Slug *
            </label>
            <input
              type="text"
              required
              value={form.slug}
              onChange={(e) => {
                setSlugLocked(true);
                const nextSlug = slugify(e.target.value);
                setForm((p) => {
                  const prevDefault = p.slug
                    ? `https://lovecalculatorname.com.co/blog/category/${p.slug}/`
                    : "";
                  const keepSyncedCanonical =
                    p.canonicalUrl && p.canonicalUrl === prevDefault
                      ? nextSlug
                        ? `https://lovecalculatorname.com.co/blog/category/${nextSlug}/`
                        : ""
                      : p.canonicalUrl;
                  return {
                    ...p,
                    slug: nextSlug,
                    canonicalUrl: keepSyncedCanonical,
                  };
                });
              }}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-600">
            Subtitle / Short Excerpt
          </label>
          <textarea
            rows={2}
            value={form.excerpt}
            onChange={(e) =>
              setForm((p) => ({ ...p, excerpt: e.target.value }))
            }
            placeholder="Brief 1–2 sentence overview shown on Blog Hub and homepage slider..."
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="mb-1 flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-600">
                Category
              </label>
              <button
                type="button"
                onClick={() => setInlineAddCatOpen((p) => !p)}
                className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-indigo-600 hover:underline"
              >
                <FolderPlus className="h-3 w-3" />
                {inlineAddCatOpen ? "Close" : "+ Add New"}
              </button>
            </div>
            {inlineAddCatOpen && (
              <div className="mb-2 flex gap-1.5">
                <input
                  type="text"
                  value={quickCatName}
                  onChange={(e) => setQuickCatName(e.target.value)}
                  placeholder="New category..."
                  className="flex-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs outline-none focus:border-indigo-500"
                />
                <button
                  type="button"
                  onClick={() => void quickAddCategory()}
                  className="rounded-lg bg-indigo-600 px-2.5 py-1 text-xs font-semibold text-white"
                >
                  Save
                </button>
              </div>
            )}
            <select
              value={form.categoryId}
              onChange={(e) =>
                setForm((p) => ({ ...p, categoryId: e.target.value }))
              }
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
            >
              <option value="">Uncategorized</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Status & Scheduling
            </label>
            <select
              value={form.status}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  status: e.target.value as BlogFormState["status"],
                }))
              }
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
            >
              <option value="draft">Draft (Hidden)</option>
              <option value="published">Published (Live)</option>
              <option value="scheduled">Scheduled Date</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Publish Date & Time
            </label>
            <input
              type="datetime-local"
              value={form.publishedAt}
              onChange={(e) =>
                setForm((p) => ({ ...p, publishedAt: e.target.value }))
              }
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-600">
                Modified Date Label
              </label>
              <button
                type="button"
                onClick={() =>
                  setForm((p) => ({
                    ...p,
                    updatedAtLabel: new Date().toLocaleDateString("en-US", {
                      month: "short",
                      day: "2-digit",
                      year: "numeric",
                    }),
                  }))
                }
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 hover:underline"
              >
                <Calendar className="h-3 w-3" /> Set Today
              </button>
            </div>
            <input
              type="text"
              value={form.updatedAtLabel}
              onChange={(e) =>
                setForm((p) => ({ ...p, updatedAtLabel: e.target.value }))
              }
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Read Time
            </label>
            <input
              type="text"
              value={form.readTime}
              onChange={(e) =>
                setForm((p) => ({ ...p, readTime: e.target.value }))
              }
              placeholder="Auto-computed (e.g. 4 min read)"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
            />
          </div>

          <div className="sm:col-span-2 flex flex-col justify-end">
            <label className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isFeatured}
                onChange={(e) =>
                  setForm((p) => ({ ...p, isFeatured: e.target.checked }))
                }
                className="h-4 w-4 accent-indigo-600"
              />
              Featured Article on Blog Hub
            </label>
          </div>
        </div>

        {/* Interactive Tags Chips */}
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-600">
            Article Tags (#topics — Press Enter or Click Add)
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={newTagInput}
              onChange={(e) => setNewTagInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addTag(newTagInput);
                }
              }}
              placeholder="e.g. Zodiac Guides, Date Ideas, Love Percentage..."
              className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
            />
            <button
              type="button"
              onClick={() => addTag(newTagInput)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              + Add Tag
            </button>
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            {form.tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700"
              >
                #{tag}
                <button
                  type="button"
                  onClick={() =>
                    setForm((p) => ({
                      ...p,
                      tags: p.tags.filter((t) => t !== tag),
                    }))
                  }
                  className="rounded-full hover:text-rose-600"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 2: 4-MODE BLOG CONTENT STUDIO */}
      <section className="space-y-4 rounded-2xl border-2 border-indigo-600 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3.5">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              2. Blog Article Body &amp; Content
            </h2>
            <p className="text-xs text-slate-500">
              Write Markdown/text with rich toolbar, paste HTML in Direct Code
              Mode, edit section blocks, or inspect the live formatted preview.
            </p>
          </div>

          <div className="flex flex-wrap gap-1 rounded-xl bg-slate-100 p-1">
            {[
              {
                id: "full" as const,
                label: "Full Article Editor",
                icon: PenTool,
              },
              {
                id: "code" as const,
                label: "Direct Code / HTML",
                icon: Code2,
              },
              {
                id: "sections" as const,
                label: `Sections (${
                  editorMode === "sections"
                    ? form.sections.length
                    : detectedSections.length
                })`,
                icon: Layers,
              },
              { id: "preview" as const, label: "Live Preview", icon: Eye },
            ].map((mode) => {
              const Icon = mode.icon;
              const active = editorMode === mode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => {
                    if (editorMode === "sections" && mode.id !== "sections") {
                      setFullContentText(sectionsToMarkdown(form.sections));
                    } else if (
                      editorMode !== "sections" &&
                      mode.id === "sections"
                    ) {
                      setForm((p) => ({
                        ...p,
                        sections: markdownToSections(fullContentText),
                      }));
                    }
                    setEditorMode(mode.id);
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    active
                      ? mode.id === "code"
                        ? "bg-slate-900 text-sky-400"
                        : "bg-indigo-600 text-white"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {mode.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* MODE A: FULL ARTICLE MARKDOWN EDITOR + RICH TOOLBAR */}
        {editorMode === "full" && (
          <div>
            <div className="flex flex-wrap items-center gap-1 rounded-t-xl border border-b-0 border-slate-200 bg-slate-50 px-3 py-2">
              {[
                ["H2", () => insertAtCursor("\n\n## ", "\n", "Heading Title")],
                ["H3", () => insertAtCursor("\n\n### ", "\n", "Subheading")],
                ["H4", () => insertAtCursor("\n\n#### ", "\n", "Minor Heading")],
                ["B", () => insertAtCursor("**", "**", "bold text")],
                ["I", () => insertAtCursor("*", "*", "italic text")],
                ["</>", () => insertAtCursor("`", "`", "code")],
              ].map(([lbl, fn]) => (
                <button
                  key={String(lbl)}
                  type="button"
                  onClick={fn as () => void}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-bold text-slate-700 hover:bg-slate-100"
                >
                  {String(lbl)}
                </button>
              ))}

              <span className="mx-1 h-5 w-px bg-slate-300" />

              <button
                type="button"
                onClick={insertLink}
                className="rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
              >
                🔗 Link
              </button>
              <button
                type="button"
                onClick={insertTable}
                className="rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
              >
                📊 Table
              </button>
              <button
                type="button"
                disabled={uploadingInline}
                onClick={() => inlineUploadRef.current?.click()}
                className="rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
              >
                {uploadingInline ? "⏳ Uploading..." : "📷 Upload Image"}
              </button>
              <input
                ref={inlineUploadRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void uploadImageFile(f, "inline");
                  e.target.value = "";
                }}
              />

              <span className="mx-1 h-5 w-px bg-slate-300" />

              <button
                type="button"
                onClick={() =>
                  insertAtCursor("\n\n> Key Takeaway: ", "\n", "Summary insight")
                }
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
              >
                🛡️ Takeaway
              </button>
              <button
                type="button"
                onClick={() =>
                  insertAtCursor('\n\n> Quote: "', '"\n', "Featured quote")
                }
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
              >
                💬 Quote
              </button>
              <button
                type="button"
                onClick={() =>
                  insertAtCursor("\n\n- Point 1\n- Point 2\n- Point 3\n")
                }
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
              >
                • Bullets
              </button>
              <button
                type="button"
                onClick={() =>
                  insertAtCursor("\n\n1. Step 1\n2. Step 2\n3. Step 3\n")
                }
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
              >
                1. List
              </button>
              <button
                type="button"
                onClick={() => insertAtCursor("\n\n---\n\n")}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
              >
                ― Divider
              </button>
              <button
                type="button"
                onClick={() => {
                  const formatted = smartFormatPlainArticleText(fullContentText);
                  setFullContentText(formatted);
                  notify(
                    "success",
                    "Plain text auto-formatted into clean headings, bullets & paragraphs!",
                  );
                }}
                className="rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
              >
                ✨ Auto-Format Text
              </button>
            </div>

            <textarea
              ref={textareaRef}
              rows={18}
              value={fullContentText}
              onChange={(e) => setFullContentText(e.target.value)}
              className="w-full rounded-b-xl border border-slate-200 p-4 font-mono text-sm leading-relaxed text-slate-800 outline-none focus:border-indigo-500"
            />
            <div className="mt-2 flex flex-wrap justify-between text-xs text-slate-500">
              <span>Word Count: {wordCount} words</span>
              <span>Headings / Sections Detected: {detectedSections.length}</span>
            </div>
          </div>
        )}

        {/* MODE B: DIRECT CODE / HTML MODE */}
        {editorMode === "code" && (
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-t-xl border border-b-0 border-slate-800 bg-slate-900 px-4 py-2.5">
              <span className="font-mono text-xs font-bold text-sky-400">
                &lt;/&gt; CODE / HTML MODE
              </span>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setFullContentText(htmlToMarkdown(fullContentText));
                    notify(
                      "success",
                      "HTML code converted into clean structured Markdown!",
                    );
                  }}
                  className="rounded-lg bg-emerald-600 px-3 py-1 text-xs font-semibold text-white hover:bg-emerald-500"
                >
                  ⚡ Convert HTML to Article
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFullContentText(
                      `## 1. Main Topic Overview\n\nWrite your introduction here.\n\n### 1.1 Key Subtopic\n\nDetailed breakdown.\n\n> Key Takeaway: Summarize the main rule here.\n\n| Criteria | Outcome |\n| :--- | :--- |\n| Match Score | Instant Result |`,
                    );
                    notify("info", "Sample template loaded.");
                  }}
                  className="rounded-lg bg-slate-700 px-3 py-1 text-xs font-semibold text-slate-200 hover:bg-slate-600"
                >
                  📋 Load Template
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFullContentText((prev) =>
                      prev.replace(/\n{3,}/g, "\n\n").trim(),
                    );
                    notify("info", "Extra blank spacing cleaned.");
                  }}
                  className="rounded-lg bg-slate-700 px-3 py-1 text-xs font-semibold text-slate-200 hover:bg-slate-600"
                >
                  🧹 Clean Spaces
                </button>
              </div>
            </div>
            <textarea
              rows={20}
              value={fullContentText}
              onChange={(e) => setFullContentText(e.target.value)}
              placeholder="Paste raw HTML (<h2>, <p>, <table>...) or Markdown here..."
              className="w-full rounded-b-xl border border-slate-800 bg-slate-950 p-4 font-mono text-xs leading-relaxed text-sky-300 outline-none"
            />
          </div>
        )}

        {/* MODE C: SECTIONS BUILDER */}
        {editorMode === "sections" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-xs text-slate-500">
                Manage structured article blocks directly. Each section creates
                a clickable Table of Contents item.
              </p>
              <button
                type="button"
                onClick={() =>
                  setForm((p) => ({
                    ...p,
                    sections: [
                      ...p.sections,
                      {
                        id: `sec-${Date.now().toString(36)}`,
                        title: "New Section",
                        paragraphs: ["Write section content..."],
                      },
                    ],
                  }))
                }
                className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white"
              >
                <Plus className="h-3.5 w-3.5" /> Add Section
              </button>
            </div>

            {form.sections.map((sec, idx) => (
              <div
                key={sec.id || idx}
                className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700">
                    Section #{idx + 1}
                  </span>
                  {form.sections.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setForm((p) => ({
                          ...p,
                          sections: p.sections.filter((_, i) => i !== idx),
                        }))
                      }
                      className="rounded p-1 text-rose-600 hover:bg-rose-100"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  value={sec.title}
                  onChange={(e) => {
                    const updated = [...form.sections];
                    updated[idx] = {
                      ...updated[idx],
                      title: e.target.value,
                      id: slugify(e.target.value) || updated[idx].id,
                    };
                    setForm((p) => ({ ...p, sections: updated }));
                  }}
                  placeholder="Section Heading"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold outline-none focus:border-indigo-500"
                />
                <textarea
                  rows={4}
                  value={sec.paragraphs.join("\n\n")}
                  onChange={(e) => {
                    const raw = e.target.value;
                    const paras = HTML_MARKUP_REGEX.test(raw)
                      ? htmlToMarkdown(raw)
                          .split(/\n\s*\n/)
                          .map((p) => p.trim())
                          .filter(Boolean)
                      : raw.split(/\r?\n[ \t]*\r?\n/);
                    const updated = [...form.sections];
                    updated[idx] = { ...updated[idx], paragraphs: paras };
                    setForm((p) => ({ ...p, sections: updated }));
                  }}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
                />
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    value={sec.keyTakeaway || ""}
                    onChange={(e) => {
                      const updated = [...form.sections];
                      updated[idx] = {
                        ...updated[idx],
                        keyTakeaway: e.target.value,
                      };
                      setForm((p) => ({ ...p, sections: updated }));
                    }}
                    placeholder="Optional Key Takeaway box"
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs outline-none"
                  />
                  <input
                    type="text"
                    value={sec.quote || ""}
                    onChange={(e) => {
                      const updated = [...form.sections];
                      updated[idx] = { ...updated[idx], quote: e.target.value };
                      setForm((p) => ({ ...p, sections: updated }));
                    }}
                    placeholder="Optional Callout Quote"
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs outline-none"
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* MODE D: LIVE ARTICLE PREVIEW */}
        {editorMode === "preview" && (
          <div className="rounded-xl border border-slate-200 bg-slate-50/40 p-6 space-y-5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
              <span className="rounded-full bg-indigo-600 px-3 py-0.5 font-bold text-white">
                {currentCatName}
              </span>
              <span>• {form.readTime || `${Math.max(2, Math.ceil(wordCount / 200))} min read`}</span>
              {form.updatedAtLabel && <span>• Updated {form.updatedAtLabel}</span>}
            </div>

            <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
              {form.title || "Untitled Article"}
            </h1>
            <p className="text-base text-slate-600">{form.excerpt}</p>

            {form.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {form.tags.map((t) => (
                  <span
                    key={t}
                    className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700"
                  >
                    #{t}
                  </span>
                ))}
              </div>
            )}

            <div className="flex items-center gap-3 border-b border-slate-200 pb-4">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white">
                {form.authorInitials || getInitials(form.authorName) || "LC"}
              </span>
              <div>
                <p className="text-sm font-bold text-slate-900">
                  {form.authorName}
                </p>
                <p className="text-xs text-slate-500">{form.authorRole}</p>
              </div>
            </div>

            {form.featuredImage && (
              <figure className="space-y-2">
                <img
                  src={form.featuredImage}
                  alt={form.featuredImageAlt || form.title}
                  className="h-auto max-h-96 w-full rounded-2xl bg-slate-100 object-contain"
                />
                {form.imageCaption && (
                  <figcaption className="text-center text-xs text-slate-500">
                    {form.imageCaption}
                  </figcaption>
                )}
              </figure>
            )}

            <div className="space-y-6 text-sm text-slate-700">
              {detectedSections.map((sec, sIdx) => (
                <div key={sec.id || sIdx} className="space-y-3">
                  <h2 className="text-xl font-bold text-slate-900">
                    {sec.title}
                  </h2>
                  {renderMarkdownParagraphs(sec.paragraphs)}
                  {sec.subsections?.map((sub, subIdx) => (
                    <div key={sub.id || subIdx} className="space-y-2 pt-2">
                      <h3 className="text-lg font-bold text-slate-900">
                        {sub.title}
                      </h3>
                      {renderMarkdownParagraphs(sub.paragraphs)}
                    </div>
                  ))}
                  {sec.keyTakeaway && (
                    <div className="rounded-xl border border-indigo-200 bg-indigo-50 p-4 text-xs">
                      <strong>🛡️ Key Takeaway:</strong>{" "}
                      {renderInlineMarkdown(sec.keyTakeaway)}
                    </div>
                  )}
                  {sec.quote && (
                    <blockquote className="rounded-xl border-l-4 border-rose-400 bg-rose-50 p-4 italic">
                      “{renderInlineMarkdown(sec.quote)}”
                    </blockquote>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-600">
            Quick Highlights Box (Optional, one takeaway per line)
          </label>
          <textarea
            rows={2}
            value={form.highlightsText}
            onChange={(e) =>
              setForm((p) => ({ ...p, highlightsText: e.target.value }))
            }
            placeholder="Key bullet takeaways displayed above the article body..."
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-indigo-500"
          />
        </div>
      </section>

      {/* SECTION 3: AUTHOR & FEATURED MEDIA */}
      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
        <h2 className="text-base font-bold text-slate-900">
          3. Author &amp; Featured Media
        </h2>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Author Name
            </label>
            <input
              type="text"
              value={form.authorName}
              onChange={(e) =>
                setForm((p) => ({ ...p, authorName: e.target.value }))
              }
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Author Role / Title
            </label>
            <input
              type="text"
              value={form.authorRole}
              onChange={(e) =>
                setForm((p) => ({ ...p, authorRole: e.target.value }))
              }
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Author Initials
            </label>
            <input
              type="text"
              maxLength={6}
              value={form.authorInitials}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  authorInitials: e.target.value.toUpperCase(),
                }))
              }
              placeholder="AS"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-600">
            Author Bio
          </label>
          <textarea
            rows={2}
            value={form.authorBio}
            onChange={(e) =>
              setForm((p) => ({ ...p, authorBio: e.target.value }))
            }
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-indigo-500"
          />
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Featured Hero Image URL / Upload
              </label>
              <div className="flex flex-wrap gap-2">
                <input
                  type="text"
                  value={form.featuredImage}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, featuredImage: e.target.value }))
                  }
                  className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-indigo-500"
                />
                <button
                  type="button"
                  disabled={uploadingHero}
                  onClick={() => heroUploadRef.current?.click()}
                  className="inline-flex items-center gap-1 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  <Upload className="h-3.5 w-3.5" />
                  {uploadingHero ? "Uploading..." : "Upload"}
                </button>
                <button
                  type="button"
                  onClick={() => setPickerTarget("featured")}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                >
                  <ImagePlus className="h-3.5 w-3.5" />
                  Library
                </button>
                <input
                  ref={heroUploadRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void uploadImageFile(f, "hero");
                    e.target.value = "";
                  }}
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Image Alt Text (SEO &amp; Accessibility)
              </label>
              <input
                type="text"
                value={form.featuredImageAlt}
                onChange={(e) =>
                  setForm((p) => ({ ...p, featuredImageAlt: e.target.value }))
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Image Caption (Displayed beneath hero image on live article)
              </label>
              <input
                type="text"
                value={form.imageCaption}
                onChange={(e) =>
                  setForm((p) => ({ ...p, imageCaption: e.target.value }))
                }
                placeholder="Optional editorial caption under cover artwork..."
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="space-y-2 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-4">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700">
                Hero Image Visual Preview
              </span>
              <button
                type="button"
                onClick={() => heroUploadRef.current?.click()}
                className="font-semibold text-indigo-600 hover:underline"
              >
                + Replace Image
              </button>
            </div>
            {form.featuredImage && (
              <img
                src={form.featuredImage}
                alt={form.featuredImageAlt || form.title}
                className="aspect-[16/9] w-full rounded-xl bg-slate-100 object-contain"
              />
            )}
            {form.imageCaption && (
              <p className="text-center text-xs text-slate-500">
                {form.imageCaption}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* SECTION 4: COMPLETE SEO, SCHEMA.ORG & OPENGRAPH PREVIEWS */}
      <section className="space-y-5 rounded-2xl border-2 border-sky-600 bg-sky-50/40 p-5 shadow-2xs">
        <div>
          <h2 className="text-lg font-bold text-sky-900">
            4. Article SEO, Schema.org &amp; Search Optimization
          </h2>
          <p className="text-xs text-sky-700">
            Configure Google search meta tags, Schema.org rich snippets, and
            live SERP &amp; social sharing cards.
          </p>
        </div>

        <div className="grid gap-6 xl:grid-cols-2">
          <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Robots Meta Tag (Search Engine Crawling)
              </label>
              <select
                value={robotsValue}
                onChange={(e) => {
                  const v = e.target.value;
                  setForm((p) => ({
                    ...p,
                    robotsIndex: !v.includes("noindex"),
                    robotsFollow: !v.includes("nofollow"),
                  }));
                }}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-indigo-500"
              >
                <option value="index, follow">
                  index, follow (Default - Allow indexing &amp; links)
                </option>
                <option value="noindex, follow">noindex, follow</option>
                <option value="index, nofollow">index, nofollow</option>
                <option value="noindex, nofollow">noindex, nofollow</option>
              </select>
            </div>

            <div>
              <div className="mb-1 flex justify-between text-xs">
                <label className="font-semibold text-slate-600">
                  SEO Meta Title (Title Tag)
                </label>
                <span
                  className={
                    form.seoTitle.length <= 60
                      ? "text-emerald-700"
                      : "text-amber-700"
                  }
                >
                  {form.seoTitle.length} / 60 chars
                </span>
              </div>
              <input
                type="text"
                value={form.seoTitle}
                onChange={(e) =>
                  setForm((p) => ({ ...p, seoTitle: e.target.value }))
                }
                placeholder={`${form.title || "Article Title"} | LoveCalculator Blog`}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <div className="mb-1 flex justify-between text-xs">
                <label className="font-semibold text-slate-600">
                  SEO Meta Description
                </label>
                <span
                  className={
                    form.seoDescription.length <= 160
                      ? "text-emerald-700"
                      : "text-amber-700"
                  }
                >
                  {form.seoDescription.length} / 160 chars
                </span>
              </div>
              <textarea
                rows={2}
                value={form.seoDescription}
                onChange={(e) =>
                  setForm((p) => ({ ...p, seoDescription: e.target.value }))
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Focus Keyword
                </label>
                <input
                  type="text"
                  value={form.focusKeyword}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, focusKeyword: e.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Meta Keywords (comma separated)
                </label>
                <input
                  type="text"
                  value={form.metaKeywords}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, metaKeywords: e.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Canonical URL Override
              </label>
              <input
                type="url"
                value={form.canonicalUrl}
                onChange={(e) =>
                  setForm((p) => ({ ...p, canonicalUrl: e.target.value }))
                }
                placeholder={effectiveCanonical}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-indigo-500"
              />
            </div>

            {/* Schema Type & Custom JSON-LD */}
            <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3">
              <label className="block text-xs font-bold text-indigo-700">
                Schema.org Structured Data Type
              </label>
              <select
                value={form.schemaType}
                onChange={(e) =>
                  setForm((p) => ({ ...p, schemaType: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs outline-none"
              >
                <option value="BlogPosting">BlogPosting (Recommended)</option>
                <option value="Article">Article</option>
                <option value="NewsArticle">NewsArticle</option>
                <option value="TechArticle">TechArticle</option>
                <option value="FAQPage">FAQPage</option>
                <option value="HowTo">HowTo</option>
              </select>
              <textarea
                rows={3}
                value={form.schemaCustom}
                onChange={(e) =>
                  setForm((p) => ({ ...p, schemaCustom: e.target.value }))
                }
                placeholder='Optional Custom Schema JSON-LD override: {"@context":"https://schema.org",...}'
                className="w-full rounded-lg border border-slate-200 bg-slate-950 p-2.5 font-mono text-[11px] text-slate-100 outline-none"
              />
            </div>

            {/* OpenGraph Social Fields */}
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <div className="mb-1 flex justify-between text-xs">
                  <label className="font-semibold text-slate-600">
                    OpenGraph Title
                  </label>
                  <span className="text-slate-400">
                    {form.ogTitle.length} / 65
                  </span>
                </div>
                <input
                  type="text"
                  value={form.ogTitle}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, ogTitle: e.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  OG Image URL
                </label>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={form.socialImage}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, socialImage: e.target.value }))
                    }
                    placeholder={form.featuredImage}
                    className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setPickerTarget("social")}
                    className="rounded-xl border border-slate-200 px-2.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    Pick
                  </button>
                </div>
              </div>
            </div>

            <div>
              <div className="mb-1 flex justify-between text-xs">
                <label className="font-semibold text-slate-600">
                  OpenGraph Description
                </label>
                <span className="text-slate-400">
                  {form.ogDescription.length} / 155
                </span>
              </div>
              <textarea
                rows={2}
                value={form.ogDescription}
                onChange={(e) =>
                  setForm((p) => ({ ...p, ogDescription: e.target.value }))
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none"
              />
            </div>
          </div>

          <SerpPreviewPanel
            title={form.seoTitle || form.title}
            description={form.seoDescription || form.excerpt}
            url={effectiveCanonical}
            focusKeyword={form.focusKeyword}
            contentText={fullContentText}
            ogImage={form.socialImage || form.featuredImage}
            ogTitle={form.ogTitle || form.seoTitle || form.title}
            ogDescription={
              form.ogDescription || form.seoDescription || form.excerpt
            }
          />
        </div>
      </section>

      <MediaPickerModal
        open={pickerTarget !== null}
        onClose={() => setPickerTarget(null)}
        onSelect={(item) => {
          if (pickerTarget === "featured") {
            setForm((p) => ({
              ...p,
              featuredImage: item.file_url,
              featuredImageAlt: p.featuredImageAlt || item.alt_text || "",
            }));
          } else if (pickerTarget === "social") {
            setForm((p) => ({ ...p, socialImage: item.file_url }));
          }
        }}
      />

      <ToastStack
        toasts={toasts}
        onDismiss={(id) =>
          setToasts((prev) => prev.filter((t) => t.id !== id))
        }
      />
    </form>
  );
}
