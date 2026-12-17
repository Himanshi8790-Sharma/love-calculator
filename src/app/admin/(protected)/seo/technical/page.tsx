"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import {
  ExternalLink,
  Loader2,
  Plus,
  Save,
  Trash2,
} from "lucide-react";
import {
  ToastStack,
  type ToastMessage,
} from "@/components/admin/AdminFeedback";
import { adminFetch } from "@/lib/adminApi";

type RedirectRule = {
  id: number;
  source_path: string;
  destination_path: string;
  status_code: number;
  is_active: boolean;
  hits: number;
};

type IndexingItem = {
  page_key: string;
  route_path: string;
  robots_index: boolean;
  robots_follow: boolean;
  include_in_sitemap: boolean;
  sitemap_priority: number;
  canonical_url: string | null;
};

type TechnicalSeoData = {
  robotsTxtExtra: string;
  sitemapIncludeBlogs: boolean;
  sitemapIncludePages: boolean;
  canonicalBaseUrl: string;
  publishedBlogCount: number;
  redirects: RedirectRule[];
  pageIndexing: IndexingItem[];
};

export default function AdminTechnicalSeoPage() {
  const [data, setData] = useState<TechnicalSeoData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [newSource, setNewSource] = useState("");
  const [newDest, setNewDest] = useState("");
  const [newCode, setNewCode] = useState("301");

  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  function notify(type: ToastMessage["type"], text: string) {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, type, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }

  async function loadTech() {
    setLoading(true);
    try {
      const res = await adminFetch<TechnicalSeoData>("/api/seo/technical");
      setData(res);
    } catch (err) {
      notify(
        "error",
        err instanceof Error ? err.message : "Failed to load technical SEO",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadTech();
  }, []);

  async function saveTechnical(e: FormEvent) {
    e.preventDefault();
    if (!data) return;
    setSaving(true);
    try {
      await adminFetch("/api/seo/technical", {
        method: "PUT",
        body: JSON.stringify({
          robotsTxtExtra: data.robotsTxtExtra,
          sitemapIncludeBlogs: data.sitemapIncludeBlogs,
          sitemapIncludePages: data.sitemapIncludePages,
        }),
      });
      notify("success", "Sitemap & robots.txt configuration saved.");
    } catch (err) {
      notify(
        "error",
        err instanceof Error ? err.message : "Failed to save settings",
      );
    } finally {
      setSaving(false);
    }
  }

  async function addRedirect(e: FormEvent) {
    e.preventDefault();
    try {
      await adminFetch("/api/seo/redirects", {
        method: "POST",
        body: JSON.stringify({
          sourcePath: newSource,
          destinationPath: newDest,
          statusCode: Number(newCode),
        }),
      });
      setNewSource("");
      setNewDest("");
      notify("success", "Redirect rule added.");
      void loadTech();
    } catch (err) {
      notify(
        "error",
        err instanceof Error ? err.message : "Failed to create redirect",
      );
    }
  }

  async function toggleRedirect(rule: RedirectRule) {
    try {
      await adminFetch(`/api/seo/redirects/${rule.id}`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: !rule.is_active }),
      });
      void loadTech();
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Toggle failed");
    }
  }

  async function deleteRedirect(id: number) {
    try {
      await adminFetch(`/api/seo/redirects/${id}`, { method: "DELETE" });
      notify("success", "Redirect deleted.");
      void loadTech();
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Delete failed");
    }
  }

  if (loading || !data) {
    return (
      <div className="flex items-center justify-center py-20 text-slate-500">
        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
        Loading technical SEO settings...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Technical SEO Management
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Manage XML sitemap inclusion, robots.txt directives, redirects, and
            route indexing status
          </p>
        </div>

        <div className="flex gap-2.5">
          <a
            href="/sitemap.xml"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            sitemap.xml <ExternalLink className="h-3.5 w-3.5" />
          </a>
          <a
            href="/robots.txt"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            robots.txt <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      {/* Sitemap & Robots Form */}
      <form
        onSubmit={saveTechnical}
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-semibold text-slate-900">
            XML Sitemap & robots.txt Rules
          </h2>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            {saving ? "Saving..." : "Save Settings"}
          </button>
        </div>

        <div className="flex flex-wrap gap-6">
          <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
            <input
              type="checkbox"
              checked={data.sitemapIncludePages}
              onChange={(e) =>
                setData((p) =>
                  p ? { ...p, sitemapIncludePages: e.target.checked } : p,
                )
              }
              className="h-4 w-4 accent-indigo-600"
            />
            Include indexable website pages in sitemap.xml
          </label>

          <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
            <input
              type="checkbox"
              checked={data.sitemapIncludeBlogs}
              onChange={(e) =>
                setData((p) =>
                  p ? { ...p, sitemapIncludeBlogs: e.target.checked } : p,
                )
              }
              className="h-4 w-4 accent-indigo-600"
            />
            Include published blogs ({data.publishedBlogCount}) in sitemap.xml
          </label>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-600">
            Additional Disallow Paths (one path per line, e.g. `/temp/`)
          </label>
          <textarea
            rows={3}
            value={data.robotsTxtExtra}
            onChange={(e) =>
              setData((p) =>
                p ? { ...p, robotsTxtExtra: e.target.value } : p,
              )
            }
            placeholder="/private-path/"
            className="w-full rounded-xl border border-slate-200 px-3 py-2 font-mono text-xs outline-none focus:border-indigo-500"
          />
          <p className="mt-1 text-[11px] text-slate-500">
            `/admin/`, `/api/`, `/_next/`, and `/result/` remain protected
            automatically.
          </p>
        </div>
      </form>

      {/* Redirects Manager */}
      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
        <h2 className="text-base font-semibold text-slate-900">
          URL Redirects Manager (Express Live Middleware)
        </h2>

        <form
          onSubmit={addRedirect}
          className="grid gap-3 sm:grid-cols-[1fr_1fr_110px_auto]"
        >
          <input
            type="text"
            required
            value={newSource}
            onChange={(e) => setNewSource(e.target.value)}
            placeholder="Source path (e.g. /old-guide/)"
            className="rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
          />
          <input
            type="text"
            required
            value={newDest}
            onChange={(e) => setNewDest(e.target.value)}
            placeholder="Destination (e.g. /blog/ or https://...)"
            className="rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
          />
          <select
            value={newCode}
            onChange={(e) => setNewCode(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
          >
            <option value="301">301 Perm</option>
            <option value="302">302 Temp</option>
          </select>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
          >
            <Plus className="h-4 w-4" />
            Add
          </button>
        </form>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 uppercase">
              <tr>
                <th className="px-3 py-2.5">Source</th>
                <th className="px-3 py-2.5">Destination</th>
                <th className="px-3 py-2.5">Code</th>
                <th className="px-3 py-2.5">Hits</th>
                <th className="px-3 py-2.5">Status</th>
                <th className="px-3 py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.redirects.map((rule) => (
                <tr key={rule.id}>
                  <td className="px-3 py-2.5 font-mono text-xs text-slate-900">
                    {rule.source_path}
                  </td>
                  <td className="px-3 py-2.5 font-mono text-xs text-slate-600">
                    {rule.destination_path}
                  </td>
                  <td className="px-3 py-2.5 text-xs">{rule.status_code}</td>
                  <td className="px-3 py-2.5 text-xs text-slate-500">
                    {rule.hits}
                  </td>
                  <td className="px-3 py-2.5">
                    <button
                      type="button"
                      onClick={() => void toggleRedirect(rule)}
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        rule.is_active
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {rule.is_active ? "Active" : "Paused"}
                    </button>
                  </td>
                  <td className="px-3 py-2.5 text-right">
                    <button
                      type="button"
                      onClick={() => void deleteRedirect(rule.id)}
                      className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Route Indexing Audit */}
      <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
        <h2 className="text-base font-semibold text-slate-900">
          Page Indexing & Canonical Audit
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 font-semibold text-slate-600 uppercase">
              <tr>
                <th className="px-3 py-2">Route</th>
                <th className="px-3 py-2">Robots</th>
                <th className="px-3 py-2">Sitemap</th>
                <th className="px-3 py-2">Canonical</th>
                <th className="px-3 py-2 text-right">Edit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.pageIndexing.map((item) => (
                <tr key={item.page_key}>
                  <td className="px-3 py-2 font-mono text-slate-900">
                    {item.route_path}
                  </td>
                  <td className="px-3 py-2">
                    <span
                      className={`rounded-full px-2 py-0.5 font-semibold ${
                        item.robots_index
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {item.robots_index ? "index" : "noindex"},{" "}
                      {item.robots_follow ? "follow" : "nofollow"}
                    </span>
                  </td>
                  <td className="px-3 py-2 text-slate-600">
                    {item.include_in_sitemap ? `Yes (${item.sitemap_priority})` : "Excluded"}
                  </td>
                  <td className="px-3 py-2 font-mono text-slate-500">
                    {item.canonical_url}
                  </td>
                  <td className="px-3 py-2 text-right">
                    <Link
                      href={`/admin/seo/pages/?page=${encodeURIComponent(item.page_key)}`}
                      className="font-semibold text-indigo-600 hover:underline"
                    >
                      Edit
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <ToastStack
        toasts={toasts}
        onDismiss={(id) =>
          setToasts((prev) => prev.filter((t) => t.id !== id))
        }
      />
    </div>
  );
}
