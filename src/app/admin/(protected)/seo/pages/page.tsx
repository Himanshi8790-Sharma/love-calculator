"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState, type FormEvent } from "react";
import {
  ChevronDown,
  ChevronUp,
  ImagePlus,
  Loader2,
  Plus,
  RotateCcw,
  Save,
  Trash2,
} from "lucide-react";
import {
  ToastStack,
  type ToastMessage,
} from "@/components/admin/AdminFeedback";
import { MediaPickerModal } from "@/components/admin/MediaPickerModal";
import { SerpPreviewPanel } from "@/components/admin/SerpPreviewPanel";
import { adminFetch } from "@/lib/adminApi";
import { parseCustomSchemaText } from "@/lib/markdown";

type PageSchemaItem = {
  id: string;
  name: string;
  json: string;
};

type PageSeoRow = {
  id: number;
  page_key: string;
  route_path: string;
  seo_title: string;
  meta_description: string;
  h1_heading: string | null;
  image_alt: string | null;
  focus_keyword: string | null;
  secondary_keywords: string[];
  canonical_url: string | null;
  robots_index: boolean;
  robots_follow: boolean;
  schema_type: string | null;
  schemas: PageSchemaItem[] | null;
  og_title: string | null;
  og_description: string | null;
  og_image: string | null;
  twitter_title: string | null;
  twitter_description: string | null;
  twitter_image: string | null;
  structured_data_json: string | null;
  include_in_sitemap: boolean;
  sitemap_priority: number;
  sitemap_changefreq: string;
};

function PageSeoInner() {
  const searchParams = useSearchParams();
  const requestedKey = searchParams.get("page") || "";

  const [pages, setPages] = useState<PageSeoRow[]>([]);
  const [selectedKey, setSelectedKey] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const [pageSchemas, setPageSchemas] = useState<PageSchemaItem[]>([]);
  const [schemasCustomized, setSchemasCustomized] = useState(false);
  const [schemasLoading, setSchemasLoading] = useState(false);
  const [expandedSchemaId, setExpandedSchemaId] = useState<string | null>(null);

  const [form, setForm] = useState({
    routePath: "/",
    h1Heading: "",
    seoTitle: "",
    metaDescription: "",
    focusKeyword: "",
    secondaryKeywords: "",
    canonicalUrl: "",
    robotsIndex: true,
    robotsFollow: true,
    schemaType: "WebPage",
    ogTitle: "",
    ogDescription: "",
    ogImage: "",
    imageAlt: "",
    twitterTitle: "",
    twitterDescription: "",
    twitterImage: "",
    includeInSitemap: true,
    sitemapPriority: 0.7,
    sitemapChangefreq: "monthly",
  });

  function notify(type: ToastMessage["type"], text: string) {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, type, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }

  async function applyRow(row: PageSeoRow) {
    setSelectedKey(row.page_key);
    setExpandedSchemaId(null);
    setForm({
      routePath: row.route_path || "/",
      h1Heading:
        row.h1_heading || row.seo_title?.split("|")[0]?.trim() || "",
      seoTitle: row.seo_title || "",
      metaDescription: row.meta_description || "",
      focusKeyword: row.focus_keyword || "",
      secondaryKeywords: (row.secondary_keywords || []).join(", "),
      canonicalUrl: row.canonical_url || "",
      robotsIndex: row.robots_index,
      robotsFollow: row.robots_follow,
      schemaType: row.schema_type || "WebPage",
      ogTitle: row.og_title || "",
      ogDescription: row.og_description || "",
      ogImage: row.og_image || "",
      imageAlt: row.image_alt || "",
      twitterTitle: row.twitter_title || "",
      twitterDescription: row.twitter_description || "",
      twitterImage: row.twitter_image || "",
      includeInSitemap: row.include_in_sitemap,
      sitemapPriority: Number(row.sitemap_priority ?? 0.7),
      sitemapChangefreq: row.sitemap_changefreq || "monthly",
    });

    if (Array.isArray(row.schemas)) {
      setPageSchemas(row.schemas);
      setSchemasCustomized(true);
    } else {
      setSchemasLoading(true);
      try {
        const res = await adminFetch<{
          success: boolean;
          isCustom: boolean;
          schemas: PageSchemaItem[];
        }>(
          `/api/seo/page-schemas?pageKey=${encodeURIComponent(row.page_key)}`,
        );
        setPageSchemas(res.schemas || []);
        setSchemasCustomized(Boolean(res.isCustom));
      } catch {
        setPageSchemas([]);
        setSchemasCustomized(false);
      } finally {
        setSchemasLoading(false);
      }
    }
  }

  async function loadPages(preferKey?: string) {
    setLoading(true);
    try {
      const data = await adminFetch<{ pages: PageSeoRow[] }>("/api/seo/pages");
      setPages(data.pages);
      const target =
        data.pages.find((p) => p.page_key === (preferKey || requestedKey)) ||
        data.pages[0];
      if (target) await applyRow(target);
    } catch (err) {
      notify(
        "error",
        err instanceof Error ? err.message : "Failed to load page SEO",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadPages();
  }, []);

  function addPageSchema(templateType: string) {
    const pageUrl =
      form.canonicalUrl ||
      `https://lovecalculatorname.com.co${form.routePath || "/"}`;
    const title = form.seoTitle || "LoveCalculator";
    const desc = form.metaDescription || "";

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let templateObj: Record<string, any> = {
      "@context": "https://schema.org",
      "@type": templateType === "Custom" ? "Thing" : templateType,
      name: title,
      description: desc,
      url: pageUrl,
    };

    if (templateType === "FAQPage") {
      templateObj = {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: [
          {
            "@type": "Question",
            name: "How does LoveCalculator calculate compatibility?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "LoveCalculator normalizes both names consistently in your browser to generate a repeatable playful compatibility score.",
            },
          },
        ],
      };
    } else if (
      templateType === "WebApplication" ||
      templateType === "SoftwareApplication"
    ) {
      templateObj = {
        "@context": "https://schema.org",
        "@type": templateType,
        name: title,
        description: desc,
        url: pageUrl,
        applicationCategory: "EntertainmentApplication",
        operatingSystem: "Any",
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      };
    } else if (templateType === "HowTo") {
      templateObj = {
        "@context": "https://schema.org",
        "@type": "HowTo",
        name: title,
        description: desc,
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Enter Two Names",
            text: "Type your name and partner name into the calculator fields.",
          },
        ],
      };
    } else if (templateType === "LocalBusiness") {
      templateObj = {
        "@context": "https://schema.org",
        "@type": "LocalBusiness",
        name: "LoveCalculator",
        url: pageUrl,
        description: desc,
      };
    }

    const newItem: PageSchemaItem = {
      id: `schema-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: templateType === "Custom" ? "Custom Schema" : templateType,
      json: JSON.stringify(templateObj, null, 2),
    };
    setPageSchemas((prev) => [...prev, newItem]);
    setSchemasCustomized(true);
    setExpandedSchemaId(newItem.id);
  }

  function updatePageSchemaItem(id: string, patch: Partial<PageSchemaItem>) {
    setPageSchemas((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    );
    setSchemasCustomized(true);
  }

  function deletePageSchemaItem(id: string) {
    setPageSchemas((prev) => prev.filter((s) => s.id !== id));
    setSchemasCustomized(true);
    if (expandedSchemaId === id) setExpandedSchemaId(null);
  }

  async function resetSchemasToDefault() {
    if (!selectedKey) return;
    setSchemasLoading(true);
    try {
      const res = await adminFetch<{ schemas: PageSchemaItem[] }>(
        `/api/seo/page-schemas?pageKey=${encodeURIComponent(selectedKey)}&reset=1`,
      );
      setPageSchemas(res.schemas || []);
      setSchemasCustomized(false);
      setExpandedSchemaId(null);
      notify(
        "info",
        "Schemas reset to auto defaults (click Save Page SEO to apply).",
      );
    } catch {
      notify("error", "Failed to load default schemas.");
    } finally {
      setSchemasLoading(false);
    }
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    if (!selectedKey) return;

    const sanitizedSchemas: PageSchemaItem[] = [];
    if (schemasCustomized) {
      for (let i = 0; i < pageSchemas.length; i++) {
        const item = pageSchemas[i];
        const check = parseCustomSchemaText(item.json);
        if (!check.valid || !check.parsed) {
          setExpandedSchemaId(item.id);
          notify(
            "error",
            `Schema #${i + 1} (${item.name}) has invalid JSON: ${check.error || "Invalid JSON"}`,
          );
          return;
        }
        const detectedType = Array.isArray(check.parsed?.["@type"])
          ? check.parsed["@type"].join(", ")
          : check.parsed?.["@type"];
        sanitizedSchemas.push({
          id: item.id,
          name:
            item.name.trim() || String(detectedType || `Schema ${i + 1}`),
          json: JSON.stringify(check.parsed, null, 2),
        });
      }
    }

    setSaving(true);
    try {
      await adminFetch(`/api/seo/pages/${encodeURIComponent(selectedKey)}`, {
        method: "PUT",
        body: JSON.stringify({
          ...form,
          schemas: schemasCustomized ? sanitizedSchemas : null,
        }),
      });
      notify("success", `Saved all 12 SEO signals & schemas for "${selectedKey}".`);
      void loadPages(selectedKey);
    } catch (err) {
      notify(
        "error",
        err instanceof Error ? err.message : "Failed to save SEO",
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-slate-500">
        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
        Loading page SEO configurations...
      </div>
    );
  }

  const activeRow = pages.find((p) => p.page_key === selectedKey);
  const robotsCombined = `${form.robotsIndex ? "index" : "noindex"}, ${
    form.robotsFollow ? "follow" : "nofollow"
  }`;

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Page-by-Page SEO Metadata & Multi-Schema Manager
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Configure all 12 on-page SEO signals, OpenGraph previews, and
            custom Schema.org JSON-LD blocks for every route
          </p>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-xs hover:bg-indigo-700 disabled:opacity-50"
        >
          <Save className="h-4 w-4" />
          {saving ? "Saving..." : "Save Page SEO"}
        </button>
      </div>

      {/* Route Selector */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
        <label className="text-xs font-semibold tracking-wide text-slate-600 uppercase">
          Select Page Route:
        </label>
        <select
          value={selectedKey}
          onChange={(e) => {
            const match = pages.find((p) => p.page_key === e.target.value);
            if (match) void applyRow(match);
          }}
          className="min-w-[260px] flex-1 max-w-md rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-900 outline-none focus:border-indigo-500"
        >
          {pages.map((p) => (
            <option key={p.page_key} value={p.page_key}>
              {p.route_path} ({p.page_key})
            </option>
          ))}
        </select>
        {activeRow && (
          <a
            href={activeRow.route_path}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-semibold text-indigo-600 hover:underline"
          >
            Open Live Page ↗
          </a>
        )}
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        {/* Left Column: All 12 On-Page Signals + Multi-Schema */}
        <div className="space-y-6">
          <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
            <h2 className="text-base font-semibold text-slate-900">
              On-Page SEO & OpenGraph Signals
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  1. URL Slug / Route Path
                </label>
                <input
                  type="text"
                  disabled
                  value={form.routePath}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-600"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  2. Primary H1 Heading Tag
                </label>
                <input
                  type="text"
                  value={form.h1Heading}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, h1Heading: e.target.value }))
                  }
                  placeholder="Primary page H1 heading"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div>
              <div className="mb-1 flex justify-between text-xs">
                <label className="font-semibold text-slate-600">
                  3. SEO Meta Title (Title Tag) *
                </label>
                <span
                  className={
                    form.seoTitle.length <= 60
                      ? "font-medium text-emerald-700"
                      : "font-medium text-amber-700"
                  }
                >
                  {form.seoTitle.length} / 60 chars
                </span>
              </div>
              <input
                type="text"
                required
                value={form.seoTitle}
                onChange={(e) =>
                  setForm((p) => ({ ...p, seoTitle: e.target.value }))
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <div className="mb-1 flex justify-between text-xs">
                <label className="font-semibold text-slate-600">
                  4. SEO Meta Description *
                </label>
                <span
                  className={
                    form.metaDescription.length <= 160
                      ? "font-medium text-emerald-700"
                      : "font-medium text-amber-700"
                  }
                >
                  {form.metaDescription.length} / 160 chars
                </span>
              </div>
              <textarea
                rows={3}
                required
                value={form.metaDescription}
                onChange={(e) =>
                  setForm((p) => ({ ...p, metaDescription: e.target.value }))
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  5. Focus Keyword & Secondary Keywords
                </label>
                <input
                  type="text"
                  value={form.focusKeyword}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, focusKeyword: e.target.value }))
                  }
                  placeholder="Primary keyword"
                  className="mb-2 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                />
                <input
                  type="text"
                  value={form.secondaryKeywords}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      secondaryKeywords: e.target.value,
                    }))
                  }
                  placeholder="Secondary keywords (comma separated)"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  6. Canonical URL
                </label>
                <input
                  type="url"
                  value={form.canonicalUrl}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, canonicalUrl: e.target.value }))
                  }
                  className="mb-2 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                />
                <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={form.includeInSitemap}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        includeInSitemap: e.target.checked,
                      }))
                    }
                    className="h-4 w-4 accent-indigo-600"
                  />
                  Include in sitemap.xml (Priority: {form.sitemapPriority})
                </label>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  7. Robots Meta Tag (Crawling)
                </label>
                <select
                  value={robotsCombined}
                  onChange={(e) => {
                    const v = e.target.value;
                    setForm((p) => ({
                      ...p,
                      robotsIndex: !v.includes("noindex"),
                      robotsFollow: !v.includes("nofollow"),
                    }));
                  }}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
                >
                  <option value="index, follow">
                    index, follow (Default)
                  </option>
                  <option value="noindex, follow">noindex, follow</option>
                  <option value="index, nofollow">index, nofollow</option>
                  <option value="noindex, nofollow">noindex, nofollow</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  8. Primary Schema Type
                </label>
                <select
                  value={form.schemaType}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, schemaType: e.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
                >
                  <option value="WebApplication">WebApplication (Calculators)</option>
                  <option value="FAQPage">FAQPage</option>
                  <option value="HowTo">HowTo (Guides)</option>
                  <option value="Article">Article</option>
                  <option value="Blog">Blog</option>
                  <option value="AboutPage">AboutPage</option>
                  <option value="ContactPage">ContactPage</option>
                  <option value="CollectionPage">CollectionPage</option>
                  <option value="WebPage">WebPage</option>
                </select>
              </div>
            </div>

            {/* Social Media OpenGraph Cards 9-12 */}
            <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <p className="text-xs font-bold text-indigo-700 uppercase">
                OpenGraph & Image Accessibility (Signals 9–12)
              </p>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <div className="mb-1 flex justify-between text-xs">
                    <label className="font-semibold text-slate-600">
                      9. OG:Title
                    </label>
                    <span className="text-slate-500">
                      {form.ogTitle.length} / 65
                    </span>
                  </div>
                  <input
                    type="text"
                    value={form.ogTitle}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, ogTitle: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    10. OG:Image URL
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={form.ogImage}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, ogImage: e.target.value }))
                      }
                      className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-indigo-500"
                    />
                    <button
                      type="button"
                      onClick={() => setPickerOpen(true)}
                      className="rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-slate-700 hover:bg-slate-100"
                    >
                      <ImagePlus className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <div className="mb-1 flex justify-between text-xs">
                    <label className="font-semibold text-slate-600">
                      11. OG:Description
                    </label>
                    <span className="text-slate-500">
                      {form.ogDescription.length} / 155
                    </span>
                  </div>
                  <textarea
                    rows={2}
                    value={form.ogDescription}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        ogDescription: e.target.value,
                        twitterDescription: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    12. Social Image Alt Text
                  </label>
                  <textarea
                    rows={2}
                    value={form.imageAlt}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, imageAlt: e.target.value }))
                    }
                    placeholder="Accessible image description..."
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-indigo-500"
                  />
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Right Column: Multi-Schema Manager + Live SERP & Social Card */}
        <div className="space-y-6">
          <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Active Page Schemas ({pageSchemas.length})
                </h2>
                <p className="text-xs text-slate-500">
                  {schemasCustomized
                    ? "Customized JSON-LD schemas active on this route."
                    : "Automatic defaults loaded. Edit, delete, or add schemas."}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {schemasCustomized && (
                  <button
                    type="button"
                    onClick={() => void resetSchemasToDefault()}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reset Defaults
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => addPageSchema("Custom")}
                  className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Schema
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-2.5">
              <span className="text-[11px] font-bold text-slate-600">
                Quick Add:
              </span>
              {[
                "FAQPage",
                "WebApplication",
                "SoftwareApplication",
                "HowTo",
                "Article",
                "LocalBusiness",
              ].map((tpl) => (
                <button
                  key={tpl}
                  type="button"
                  onClick={() => addPageSchema(tpl)}
                  className="rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 hover:border-indigo-400 hover:text-indigo-700"
                >
                  + {tpl}
                </button>
              ))}
            </div>

            {schemasLoading ? (
              <p className="py-4 text-center text-xs text-slate-500">
                Loading page schemas...
              </p>
            ) : pageSchemas.length === 0 ? (
              <p className="py-4 text-center text-xs text-slate-500">
                No custom schemas active. Click Add Schema or Reset Defaults.
              </p>
            ) : (
              <div className="space-y-2.5">
                {pageSchemas.map((item, idx) => {
                  const isExpanded = expandedSchemaId === item.id;
                  const check = parseCustomSchemaText(item.json);
                  return (
                    <div
                      key={item.id}
                      className={`overflow-hidden rounded-xl border ${
                        check.valid ? "border-slate-200" : "border-rose-300"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 bg-slate-50 px-3 py-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="rounded-full bg-indigo-600 px-2 py-0.5 text-[10px] font-bold text-white">
                            #{idx + 1}
                          </span>
                          <span className="truncate text-xs font-bold text-slate-900">
                            {item.name || `Schema ${idx + 1}`}
                          </span>
                          <span
                            className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                              check.valid
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-rose-100 text-rose-800"
                            }`}
                          >
                            {check.valid ? "✓ Valid JSON" : "✕ Invalid JSON"}
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedSchemaId(isExpanded ? null : item.id)
                            }
                            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-700"
                          >
                            {isExpanded ? (
                              <>
                                <ChevronUp className="h-3 w-3" /> Close
                              </>
                            ) : (
                              <>
                                <ChevronDown className="h-3 w-3" /> Edit
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => deletePageSchemaItem(item.id)}
                            className="rounded-md p-1 text-rose-600 hover:bg-rose-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      {isExpanded && (
                        <div className="space-y-2.5 bg-white p-3">
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={item.name}
                              onChange={(e) =>
                                updatePageSchemaItem(item.id, {
                                  name: e.target.value,
                                })
                              }
                              placeholder="Schema label"
                              className="flex-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs outline-none focus:border-indigo-500"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                if (check.valid && check.parsed) {
                                  updatePageSchemaItem(item.id, {
                                    json: JSON.stringify(
                                      check.parsed,
                                      null,
                                      2,
                                    ),
                                  });
                                } else {
                                  notify("error", check.error || "Invalid JSON");
                                }
                              }}
                              className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                            >
                              Format JSON
                            </button>
                          </div>
                          <textarea
                            rows={8}
                            value={item.json}
                            onChange={(e) =>
                              updatePageSchemaItem(item.id, {
                                json: e.target.value,
                              })
                            }
                            className="w-full rounded-xl border border-slate-200 bg-slate-950 p-3 font-mono text-xs text-slate-100 outline-none focus:border-indigo-500"
                          />
                          {!check.valid && (
                            <p className="text-[11px] text-rose-600">
                              {check.error}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <SerpPreviewPanel
            title={form.seoTitle}
            description={form.metaDescription}
            url={
              form.canonicalUrl ||
              `https://lovecalculatorname.com.co${form.routePath || "/"}`
            }
            focusKeyword={form.focusKeyword}
            ogImage={form.ogImage}
          />
        </div>
      </div>

      <MediaPickerModal
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={(item) =>
          setForm((p) => ({
            ...p,
            ogImage: item.file_url,
            twitterImage: item.file_url,
            imageAlt: p.imageAlt || item.alt_text || "",
          }))
        }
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

export default function AdminPageSeoPage() {
  return (
    <Suspense>
      <PageSeoInner />
    </Suspense>
  );
}
