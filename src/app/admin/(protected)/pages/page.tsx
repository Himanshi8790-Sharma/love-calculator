"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ExternalLink, FileEdit, Loader2 } from "lucide-react";
import { adminFetch } from "@/lib/adminApi";

type PageSummary = {
  id: number;
  slug: string;
  route_path: string;
  title: string;
  page_group: string;
  status: string;
  has_unpublished_changes: boolean;
  published_at: string | null;
  updated_at: string;
  seo_title: string | null;
  robots_index: boolean;
};

export default function AdminPagesListPage() {
  const [pages, setPages] = useState<PageSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    adminFetch<{ pages: PageSummary[] }>("/api/pages")
      .then((res) => setPages(res.pages))
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Failed to load pages"),
      )
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Pages Management</h1>
        <p className="mt-0.5 text-sm text-slate-500">
          Edit headings, descriptions, sections, images, and drafts across all
          public website routes without breaking design or calculators
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs">
        {loading ? (
          <div className="flex items-center justify-center py-14 text-slate-500">
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            Loading pages...
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold tracking-wide text-slate-600 uppercase">
                <tr>
                  <th className="px-4 py-3">Page Title & URL</th>
                  <th className="px-4 py-3">Group</th>
                  <th className="px-4 py-3">State</th>
                  <th className="px-4 py-3">Indexing</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pages.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3.5">
                      <Link
                        href={`/admin/pages/${p.slug}/`}
                        className="font-semibold text-slate-900 hover:text-indigo-600"
                      >
                        {p.title}
                      </Link>
                      <p className="text-xs text-slate-500">{p.route_path}</p>
                    </td>
                    <td className="px-4 py-3.5 text-xs capitalize text-slate-600">
                      {p.page_group}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex flex-wrap gap-1.5">
                        <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 capitalize">
                          {p.status}
                        </span>
                        {p.has_unpublished_changes && (
                          <span className="inline-flex rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
                            Draft Pending
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-xs">
                      <span
                        className={
                          p.robots_index ? "text-emerald-700" : "text-slate-500"
                        }
                      >
                        {p.robots_index ? "Indexable" : "noindex"}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <a
                          href={p.route_path}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                          title="Open Public Page"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </a>
                        <Link
                          href={`/admin/pages/${p.slug}/`}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                        >
                          <FileEdit className="h-3.5 w-3.5" />
                          Edit Page
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
