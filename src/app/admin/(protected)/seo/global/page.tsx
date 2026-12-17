"use client";

import { useEffect, useState, type FormEvent } from "react";
import { ImagePlus, Loader2, Save } from "lucide-react";
import {
  ToastStack,
  type ToastMessage,
} from "@/components/admin/AdminFeedback";
import { MediaPickerModal } from "@/components/admin/MediaPickerModal";
import { SerpPreviewPanel } from "@/components/admin/SerpPreviewPanel";
import { adminFetch } from "@/lib/adminApi";

type GlobalSeoState = {
  siteName: string;
  titleTemplate: string;
  defaultSeoTitle: string;
  defaultMetaDescription: string;
  defaultOgImage: string;
  websiteLogo: string;
  favicon: string;
  defaultRobotsIndex: boolean;
  defaultRobotsFollow: boolean;
  canonicalBaseUrl: string;
  contactEmail: string;
  twitterHandle: string;
  twitterCard: string;
  googleVerification: string;
  ga4MeasurementId: string;
  socialLinks: {
    instagram?: string;
    facebook?: string;
    twitter?: string;
    pinterest?: string;
  };
  organizationSchemaJson: string;
  websiteSchemaJson: string;
};

export default function AdminGlobalSeoPage() {
  const [form, setForm] = useState<GlobalSeoState | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [pickerTarget, setPickerTarget] = useState<
    "og" | "logo" | "favicon" | null
  >(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  function notify(type: ToastMessage["type"], text: string) {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, type, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }

  useEffect(() => {
    adminFetch<{ settings: GlobalSeoState }>("/api/seo/global")
      .then((res) => setForm(res.settings))
      .catch((err) =>
        notify(
          "error",
          err instanceof Error ? err.message : "Failed to load global SEO",
        ),
      )
      .finally(() => setLoading(false));
  }, []);

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    if (!form) return;
    setSaving(true);
    try {
      await adminFetch("/api/seo/global", {
        method: "PUT",
        body: JSON.stringify(form),
      });
      notify("success", "Global SEO settings saved to MySQL.");
    } catch (err) {
      notify(
        "error",
        err instanceof Error ? err.message : "Failed to save global SEO",
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading || !form) {
    return (
      <div className="flex items-center justify-center py-20 text-slate-500">
        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
        Loading Global SEO settings...
      </div>
    );
  }

  const robotsCombined = `${form.defaultRobotsIndex ? "index" : "noindex"}, ${
    form.defaultRobotsFollow ? "follow" : "nofollow"
  }`;

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Global Search Engine Optimization (SEO)
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Configure website-wide metadata, canonical domains, social sharing,
            Google verification, GA4 analytics, and JSON-LD schema defaults.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-xs hover:bg-indigo-700 disabled:opacity-50"
        >
          <Save className="h-4 w-4" />
          {saving ? "Saving..." : "Save Global Settings"}
        </button>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <div className="space-y-6">
          <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
            <h2 className="text-base font-semibold text-slate-900">
              Website Meta Defaults
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Site Name
                </label>
                <input
                  type="text"
                  value={form.siteName}
                  onChange={(e) =>
                    setForm((p) => (p ? { ...p, siteName: e.target.value } : p))
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Title Template
                </label>
                <input
                  type="text"
                  value={form.titleTemplate || ""}
                  onChange={(e) =>
                    setForm((p) =>
                      p ? { ...p, titleTemplate: e.target.value } : p,
                    )
                  }
                  placeholder="%s | LoveCalculator"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Default Meta Title
              </label>
              <input
                type="text"
                value={form.defaultSeoTitle}
                onChange={(e) =>
                  setForm((p) =>
                    p ? { ...p, defaultSeoTitle: e.target.value } : p,
                  )
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Default Meta Description
              </label>
              <textarea
                rows={3}
                value={form.defaultMetaDescription}
                onChange={(e) =>
                  setForm((p) =>
                    p ? { ...p, defaultMetaDescription: e.target.value } : p,
                  )
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Canonical Base URL
                </label>
                <input
                  type="url"
                  value={form.canonicalBaseUrl}
                  onChange={(e) =>
                    setForm((p) =>
                      p ? { ...p, canonicalBaseUrl: e.target.value } : p,
                    )
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Default Open Graph Image
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={form.defaultOgImage}
                    onChange={(e) =>
                      setForm((p) =>
                        p ? { ...p, defaultOgImage: e.target.value } : p,
                      )
                    }
                    className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-indigo-500"
                  />
                  <button
                    type="button"
                    onClick={() => setPickerTarget("og")}
                    className="rounded-xl border border-slate-200 px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <ImagePlus className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Website Logo Path
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={form.websiteLogo}
                    onChange={(e) =>
                      setForm((p) =>
                        p ? { ...p, websiteLogo: e.target.value } : p,
                      )
                    }
                    className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-indigo-500"
                  />
                  <button
                    type="button"
                    onClick={() => setPickerTarget("logo")}
                    className="rounded-xl border border-slate-200 px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <ImagePlus className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Favicon Path
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={form.favicon}
                    onChange={(e) =>
                      setForm((p) => (p ? { ...p, favicon: e.target.value } : p))
                    }
                    className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-indigo-500"
                  />
                  <button
                    type="button"
                    onClick={() => setPickerTarget("favicon")}
                    className="rounded-xl border border-slate-200 px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <ImagePlus className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </section>

          <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
            <h2 className="text-base font-semibold text-slate-900">
              Social Media, Crawlers & Webmaster Verification
            </h2>

            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Twitter Handle
                </label>
                <input
                  type="text"
                  value={form.twitterHandle || ""}
                  onChange={(e) =>
                    setForm((p) =>
                      p ? { ...p, twitterHandle: e.target.value } : p,
                    )
                  }
                  placeholder="@lovecalculator"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Twitter Card Type
                </label>
                <select
                  value={form.twitterCard || "summary_large_image"}
                  onChange={(e) =>
                    setForm((p) =>
                      p ? { ...p, twitterCard: e.target.value } : p,
                    )
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-indigo-500"
                >
                  <option value="summary_large_image">summary_large_image</option>
                  <option value="summary">summary</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Robots Directive
                </label>
                <select
                  value={robotsCombined}
                  onChange={(e) => {
                    const v = e.target.value;
                    setForm((p) =>
                      p
                        ? {
                            ...p,
                            defaultRobotsIndex: !v.includes("noindex"),
                            defaultRobotsFollow: !v.includes("nofollow"),
                          }
                        : p,
                    );
                  }}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-indigo-500"
                >
                  <option value="index, follow">
                    index, follow (Recommended)
                  </option>
                  <option value="noindex, follow">noindex, follow</option>
                  <option value="index, nofollow">index, nofollow</option>
                  <option value="noindex, nofollow">noindex, nofollow</option>
                </select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Google Search Console Verification Code
                </label>
                <input
                  type="text"
                  value={form.googleVerification || ""}
                  onChange={(e) =>
                    setForm((p) =>
                      p ? { ...p, googleVerification: e.target.value } : p,
                    )
                  }
                  placeholder="verification-token-string"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Google Analytics 4 (GA4) Measurement ID
                </label>
                <input
                  type="text"
                  value={form.ga4MeasurementId || ""}
                  onChange={(e) =>
                    setForm((p) =>
                      p ? { ...p, ga4MeasurementId: e.target.value } : p,
                    )
                  }
                  placeholder="G-XXXXXXXXXX"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Contact Email (Organization Schema & Public Contact)
              </label>
              <input
                type="email"
                value={form.contactEmail}
                onChange={(e) =>
                  setForm((p) =>
                    p ? { ...p, contactEmail: e.target.value } : p,
                  )
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
              />
            </div>
          </section>
        </div>

        <div className="space-y-6">
          <SerpPreviewPanel
            title={form.defaultSeoTitle}
            description={form.defaultMetaDescription}
            url={`${form.canonicalBaseUrl}/`}
            ogImage={form.defaultOgImage}
          />

          <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
            <h2 className="text-base font-semibold text-slate-900">
              Social Profiles & Structured Data (JSON-LD)
            </h2>

            <div className="grid gap-3 sm:grid-cols-2">
              {(["instagram", "facebook", "twitter", "pinterest"] as const).map(
                (net) => (
                  <div key={net}>
                    <label className="mb-1 block text-xs font-semibold capitalize text-slate-600">
                      {net} URL
                    </label>
                    <input
                      type="url"
                      value={form.socialLinks?.[net] || ""}
                      onChange={(e) =>
                        setForm((p) =>
                          p
                            ? {
                                ...p,
                                socialLinks: {
                                  ...p.socialLinks,
                                  [net]: e.target.value,
                                },
                              }
                            : p,
                        )
                      }
                      placeholder={`https://${net}.com/...`}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-indigo-500"
                    />
                  </div>
                ),
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Organization Schema JSON-LD
              </label>
              <textarea
                rows={5}
                value={form.organizationSchemaJson}
                onChange={(e) =>
                  setForm((p) =>
                    p ? { ...p, organizationSchemaJson: e.target.value } : p,
                  )
                }
                className="w-full rounded-xl border border-slate-200 bg-slate-950 p-3 font-mono text-xs text-slate-100 outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                WebSite Schema JSON-LD
              </label>
              <textarea
                rows={4}
                value={form.websiteSchemaJson}
                onChange={(e) =>
                  setForm((p) =>
                    p ? { ...p, websiteSchemaJson: e.target.value } : p,
                  )
                }
                className="w-full rounded-xl border border-slate-200 bg-slate-950 p-3 font-mono text-xs text-slate-100 outline-none focus:border-indigo-500"
              />
            </div>
          </section>
        </div>
      </div>

      <MediaPickerModal
        open={pickerTarget !== null}
        onClose={() => setPickerTarget(null)}
        onSelect={(item) => {
          setForm((prev) => {
            if (!prev) return prev;
            if (pickerTarget === "og")
              return { ...prev, defaultOgImage: item.file_url };
            if (pickerTarget === "logo")
              return { ...prev, websiteLogo: item.file_url };
            return { ...prev, favicon: item.file_url };
          });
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
