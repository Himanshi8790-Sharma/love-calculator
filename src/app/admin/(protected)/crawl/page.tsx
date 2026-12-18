"use client";

import { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Loader2,
  Play,
  Search,
} from "lucide-react";
import { adminFetch } from "@/lib/adminApi";

type CrawlRow = {
  path: string;
  label: string;
  group: "calculators" | "core" | "blogs" | "seo";
  status: number;
  responseTimeMs: number;
  passed: boolean;
  issues: string[];
  title: string;
  descriptionLength: number;
  h1: string;
  hasCanonical: boolean;
  hasSchema: boolean;
};

type CrawlSummary = {
  total: number;
  passed: number;
  failed: number;
  avgResponseTimeMs: number;
};

export default function AdminCrawlPage() {
  const [crawling, setCrawling] = useState(false);
  const [summary, setSummary] = useState<CrawlSummary | null>(null);
  const [results, setResults] = useState<CrawlRow[]>([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<
    "all" | "passed" | "failed" | "calculators" | "core" | "blogs" | "seo"
  >("all");
  const [error, setError] = useState("");

  async function runCrawl() {
    setCrawling(true);
    setError("");
    try {
      const data = await adminFetch<{
        success: boolean;
        summary: CrawlSummary;
        results: CrawlRow[];
      }>("/api/crawl");
      setSummary(data.summary);
      setResults(data.results);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to run live crawl.",
      );
    } finally {
      setCrawling(false);
    }
  }

  const filtered = results.filter((r) => {
    const matchFilter =
      filter === "all"
        ? true
        : filter === "passed"
          ? r.passed
          : filter === "failed"
            ? !r.passed
            : r.group === filter;
    const q = search.trim().toLowerCase();
    const matchQ =
      !q ||
      r.path.toLowerCase().includes(q) ||
      r.label.toLowerCase().includes(q) ||
      r.title.toLowerCase().includes(q);
    return matchFilter && matchQ;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Site Crawl & Health Audit
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Live verification of HTTP status, title tags, meta descriptions, H1
            tags, canonicals, JSON-LD, and response speed across every route.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void runCrawl()}
          disabled={crawling}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-indigo-700 disabled:opacity-60"
        >
          {crawling ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Play className="h-4 w-4" />
          )}
          {crawling ? "Crawling Site..." : "Run Live Site Crawl"}
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {summary && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
            <p className="text-xs font-semibold text-slate-500 uppercase">
              Total URLs Checked
            </p>
            <p className="mt-1.5 text-2xl font-bold text-slate-900">
              {summary.total}
            </p>
          </div>
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4 shadow-2xs">
            <p className="text-xs font-semibold text-emerald-700 uppercase">
              Healthy / Passed
            </p>
            <p className="mt-1.5 text-2xl font-bold text-emerald-800">
              {summary.passed}
            </p>
          </div>
          <div
            className={`rounded-2xl border p-4 shadow-2xs ${
              summary.failed > 0
                ? "border-rose-200 bg-rose-50/50"
                : "border-slate-200 bg-white"
            }`}
          >
            <p className="text-xs font-semibold text-slate-500 uppercase">
              Warnings / Failed
            </p>
            <p
              className={`mt-1.5 text-2xl font-bold ${
                summary.failed > 0 ? "text-rose-700" : "text-slate-900"
              }`}
            >
              {summary.failed}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
            <p className="text-xs font-semibold text-slate-500 uppercase">
              Avg Response Time
            </p>
            <p className="mt-1.5 text-2xl font-bold text-slate-900">
              {summary.avgResponseTimeMs} ms
            </p>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by route path or page title..."
            className="w-full rounded-xl border border-slate-200 py-2 pr-3 pl-9 text-sm outline-none focus:border-indigo-500"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ["all", "All"],
              ["passed", "Passed"],
              ["failed", "Issues"],
              ["calculators", "Calculators"],
              ["blogs", "Blogs"],
              ["core", "Core Pages"],
              ["seo", "SEO Files"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                filter === key
                  ? "bg-slate-900 text-white"
                  : "border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs">
        {crawling && results.length === 0 ? (
          <div className="flex items-center justify-center py-16 text-slate-500">
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            Auditing routes...
          </div>
        ) : !summary ? (
          <div className="flex flex-col items-center justify-center gap-2 py-16 text-center text-slate-500">
            <p className="text-sm font-medium text-slate-700">
              No live audit results loaded yet.
            </p>
            <p className="text-xs text-slate-500">
              Click <span className="font-semibold text-indigo-600">Run Live Site Crawl</span> above to inspect all routes on demand.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 font-semibold text-slate-600 uppercase">
                <tr>
                  <th className="px-4 py-3">Route & Title</th>
                  <th className="px-4 py-3">HTTP</th>
                  <th className="px-4 py-3">Speed</th>
                  <th className="px-4 py-3">H1 & Canonical</th>
                  <th className="px-4 py-3">JSON-LD</th>
                  <th className="px-4 py-3">Health</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((row) => (
                  <tr key={row.path} className="hover:bg-slate-50/70">
                    <td className="max-w-sm px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono font-semibold text-indigo-600">
                          {row.path}
                        </span>
                        <a
                          href={row.path}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-slate-400 hover:text-slate-700"
                        >
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                      <p className="mt-0.5 truncate text-slate-600">
                        {row.title || row.label}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2 py-0.5 font-semibold ${
                          row.status === 200
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-rose-50 text-rose-700"
                        }`}
                      >
                        {row.status || "ERR"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {row.responseTimeMs} ms
                    </td>
                    <td className="px-4 py-3">
                      <p className="max-w-[200px] truncate text-slate-700">
                        {row.h1 ? `H1: ${row.h1}` : "Missing H1"}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        Canonical: {row.hasCanonical ? "Yes" : "No"} · Desc:{" "}
                        {row.descriptionLength}c
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      {row.hasSchema ? (
                        <span className="text-emerald-700 font-semibold">
                          ✓ Detected
                        </span>
                      ) : (
                        <span className="text-slate-400">None</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {row.passed ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Healthy
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 font-semibold text-amber-700">
                          <AlertTriangle className="h-3.5 w-3.5" />
                          {row.issues.join(", ")}
                        </span>
                      )}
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
