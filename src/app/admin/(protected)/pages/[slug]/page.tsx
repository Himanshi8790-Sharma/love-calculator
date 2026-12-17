"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Eye,
  ImagePlus,
  Loader2,
  Plus,
  RotateCcw,
  Save,
  Send,
  Trash2,
  X,
} from "lucide-react";
import {
  ToastStack,
  type ToastMessage,
} from "@/components/admin/AdminFeedback";
import { MediaPickerModal } from "@/components/admin/MediaPickerModal";
import { adminFetch } from "@/lib/adminApi";

type PageSection = { key: string; heading: string; body: string };

type PageContent = {
  heroBadge?: string;
  heroHeading?: string;
  heroSubheading?: string;
  ctaHeading?: string;
  ctaDescription?: string;
  ctaButtonLabel?: string;
  ctaButtonHref?: string;
  heroImage?: string;
  heroImageAlt?: string;
  sections?: PageSection[];
};

export default function AdminEditPageScreen() {
  const params = useParams<{ slug: string }>();
  const slug = String(params?.slug || "");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [routePath, setRoutePath] = useState("/");
  const [title, setTitle] = useState("");
  const [hasDraft, setHasDraft] = useState(false);
  const [content, setContent] = useState<PageContent>({});
  const [pickerOpen, setPickerOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  function notify(type: ToastMessage["type"], text: string) {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, type, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    adminFetch<{
      page: {
        title: string;
        route_path: string;
        has_unpublished_changes: boolean;
        draftContent: PageContent;
      };
    }>(`/api/pages/${encodeURIComponent(slug)}`)
      .then((res) => {
        setTitle(res.page.title);
        setRoutePath(res.page.route_path);
        setHasDraft(res.page.has_unpublished_changes);
        setContent(res.page.draftContent || {});
      })
      .catch((err) =>
        notify("error", err instanceof Error ? err.message : "Failed to load page"),
      )
      .finally(() => setLoading(false));
  }, [slug]);

  async function save(action: "draft" | "publish") {
    setSaving(true);
    try {
      await adminFetch(`/api/pages/${encodeURIComponent(slug)}`, {
        method: "PUT",
        body: JSON.stringify({ action, title, content }),
      });
      setHasDraft(action === "draft");
      notify(
        "success",
        action === "publish"
          ? "Page changes published live!"
          : "Draft saved safely (live page unchanged).",
      );
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Failed to save page");
    } finally {
      setSaving(false);
    }
  }

  async function revertDraft() {
    setSaving(true);
    try {
      const res = await adminFetch<{ content: PageContent }>(
        `/api/pages/${encodeURIComponent(slug)}/revert-draft`,
        { method: "POST" },
      );
      setContent(res.content || {});
      setHasDraft(false);
      notify("info", "Draft reverted to currently published content.");
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Failed to revert");
    } finally {
      setSaving(false);
    }
  }

  function addSection() {
    setContent((prev) => ({
      ...prev,
      sections: [
        ...(prev.sections || []),
        {
          key: `section-${(prev.sections?.length || 0) + 1}`,
          heading: "",
          body: "",
        },
      ],
    }));
  }

  function updateSection(idx: number, patch: Partial<PageSection>) {
    setContent((prev) => ({
      ...prev,
      sections: (prev.sections || []).map((s, i) =>
        i === idx ? { ...s, ...patch } : s,
      ),
    }));
  }

  function removeSection(idx: number) {
    setContent((prev) => ({
      ...prev,
      sections: (prev.sections || []).filter((_, i) => i !== idx),
    }));
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-slate-500">
        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
        Loading page editor...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/pages/"
            className="rounded-xl border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-slate-900">{title}</h1>
              {hasDraft && (
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                  Unpublished Draft
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500">Route: {routePath}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {hasDraft && (
            <button
              type="button"
              onClick={() => void revertDraft()}
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Revert Draft
            </button>
          )}
          <button
            type="button"
            onClick={() => setPreviewOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <Eye className="h-4 w-4" />
            Preview
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => void save("draft")}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50"
          >
            <Save className="h-4 w-4" />
            Save Draft
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => void save("publish")}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-xs hover:bg-indigo-700"
          >
            <Send className="h-4 w-4" />
            {saving ? "Saving..." : "Publish Updates"}
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
            <h2 className="text-base font-semibold text-slate-900">
              Page Headings & Hero Copy
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Admin Label / Page Name
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Hero Badge Label
                </label>
                <input
                  type="text"
                  value={content.heroBadge || ""}
                  onChange={(e) =>
                    setContent((p) => ({ ...p, heroBadge: e.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Hero Main Heading
              </label>
              <input
                type="text"
                value={content.heroHeading || ""}
                onChange={(e) =>
                  setContent((p) => ({ ...p, heroHeading: e.target.value }))
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Hero Subheading / Intro Description
              </label>
              <textarea
                rows={3}
                value={content.heroSubheading || ""}
                onChange={(e) =>
                  setContent((p) => ({ ...p, heroSubheading: e.target.value }))
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
              />
            </div>
          </section>

          <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
            <h2 className="text-base font-semibold text-slate-900">
              CTA Banner Block
            </h2>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                CTA Heading
              </label>
              <input
                type="text"
                value={content.ctaHeading || ""}
                onChange={(e) =>
                  setContent((p) => ({ ...p, ctaHeading: e.target.value }))
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                CTA Description
              </label>
              <textarea
                rows={2}
                value={content.ctaDescription || ""}
                onChange={(e) =>
                  setContent((p) => ({ ...p, ctaDescription: e.target.value }))
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  CTA Button Text
                </label>
                <input
                  type="text"
                  value={content.ctaButtonLabel || ""}
                  onChange={(e) =>
                    setContent((p) => ({
                      ...p,
                      ctaButtonLabel: e.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  CTA Destination Path
                </label>
                <input
                  type="text"
                  value={content.ctaButtonHref || ""}
                  onChange={(e) =>
                    setContent((p) => ({ ...p, ctaButtonHref: e.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                />
              </div>
            </div>
          </section>

          <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900">
                Manage Custom Page Sections
              </h2>
              <button
                type="button"
                onClick={addSection}
                className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Section
              </button>
            </div>

            {(content.sections || []).length === 0 ? (
              <p className="text-xs text-slate-500">
                No custom sections added yet. Existing static layout remains intact.
              </p>
            ) : (
              <div className="space-y-4">
                {(content.sections || []).map((sec, idx) => (
                  <div
                    key={idx}
                    className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50 p-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-600">
                        Section #{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeSection(idx)}
                        className="rounded p-1 text-rose-600 hover:bg-rose-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <input
                      type="text"
                      placeholder="Section heading"
                      value={sec.heading}
                      onChange={(e) =>
                        updateSection(idx, { heading: e.target.value })
                      }
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
                    />
                    <textarea
                      rows={3}
                      placeholder="Section content..."
                      value={sec.body}
                      onChange={(e) =>
                        updateSection(idx, { body: e.target.value })
                      }
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
                    />
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        <aside className="space-y-6">
          <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900">
                Page Image & Alt Text
              </h2>
              <button
                type="button"
                onClick={() => setPickerOpen(true)}
                className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
              >
                <ImagePlus className="h-3.5 w-3.5" />
                Pick Image
              </button>
            </div>
            {content.heroImage && (
              <img
                src={content.heroImage}
                alt={content.heroImageAlt || title}
                className="aspect-[16/10] w-full rounded-xl border border-slate-200 object-cover"
              />
            )}
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Image URL
              </label>
              <input
                type="text"
                value={content.heroImage || ""}
                onChange={(e) =>
                  setContent((p) => ({ ...p, heroImage: e.target.value }))
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Image Alt Text
              </label>
              <input
                type="text"
                value={content.heroImageAlt || ""}
                onChange={(e) =>
                  setContent((p) => ({ ...p, heroImageAlt: e.target.value }))
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-indigo-500"
              />
            </div>
          </section>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-2">
            <h3 className="text-sm font-semibold text-slate-900">
              Page SEO Settings
            </h3>
            <p className="text-xs text-slate-500">
              Manage meta title, description, canonical URL, and SERP preview for{" "}
              <span className="font-mono">{routePath}</span>.
            </p>
            <Link
              href={`/admin/seo/pages/?page=${encodeURIComponent(slug)}`}
              className="inline-flex text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              Open Page SEO Editor →
            </Link>
          </div>
        </aside>
      </div>

      {previewOpen && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/60 p-4">
          <div className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
              <span className="text-sm font-semibold text-slate-900">
                Draft Content Preview — {routePath}
              </span>
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="overflow-y-auto p-6 space-y-5">
              {content.heroBadge && (
                <span className="inline-block rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700">
                  {content.heroBadge}
                </span>
              )}
              <h2 className="text-2xl font-bold text-slate-900">
                {content.heroHeading || title}
              </h2>
              <p className="text-sm leading-relaxed text-slate-600">
                {content.heroSubheading}
              </p>
              {content.heroImage && (
                <img
                  src={content.heroImage}
                  alt={content.heroImageAlt || title}
                  className="max-h-56 w-full rounded-xl object-cover"
                />
              )}
              {(content.sections || []).map((s, i) => (
                <div
                  key={i}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-4"
                >
                  <h3 className="text-base font-semibold text-slate-900">
                    {s.heading}
                  </h3>
                  <p className="mt-1 text-sm text-slate-600 whitespace-pre-line">
                    {s.body}
                  </p>
                </div>
              ))}
              {content.ctaHeading && (
                <div className="rounded-2xl bg-slate-900 p-5 text-white">
                  <p className="text-base font-bold">{content.ctaHeading}</p>
                  <p className="mt-1 text-xs text-slate-300">
                    {content.ctaDescription}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <MediaPickerModal
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={(item) =>
          setContent((p) => ({
            ...p,
            heroImage: item.file_url,
            heroImageAlt: p.heroImageAlt || item.alt_text || "",
          }))
        }
      />

      <ToastStack
        toasts={toasts}
        onDismiss={(id) =>
          setToasts((prev) => prev.filter((t) => t.id !== id))
        }
      />
    </div>
  );
}
