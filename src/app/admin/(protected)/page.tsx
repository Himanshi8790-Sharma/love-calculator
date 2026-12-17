"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Activity,
  ArrowRight,
  FileText,
  HelpCircle,
  Image as ImageIcon,
  Loader2,
  Mail,
  Newspaper,
  Plus,
  Star,
} from "lucide-react";
import { adminFetch } from "@/lib/adminApi";

type DashboardData = {
  stats: {
    totalPages: number;
    totalBlogs: number;
    publishedBlogs: number;
    draftBlogs: number;
    scheduledBlogs: number;
    totalInquiries: number;
    unreadInquiries: number;
    totalMedia: number;
    totalFaqs?: number;
    totalReviews?: number;
    pendingReviews?: number;
  };
  recentBlogs: Array<{
    id: number;
    title: string;
    slug: string;
    status: string;
    category_name: string | null;
    updated_at: string;
  }>;
  recentActivity: Array<{
    id: number;
    admin_email: string | null;
    action: string;
    details: string | null;
    created_at: string;
  }>;
};

export default function AdminDashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    adminFetch<DashboardData>("/api/dashboard")
      .then(setData)
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Failed to load dashboard"),
      )
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-slate-500">
        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
        Loading dashboard metrics from MySQL...
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-700">
        {error || "Unable to load dashboard."}
      </div>
    );
  }

  const cards = [
    {
      label: "Published Articles",
      value: data.stats.publishedBlogs,
      sub: `${data.stats.draftBlogs} draft · ${data.stats.scheduledBlogs} scheduled`,
      href: "/admin/blogs/",
      icon: Newspaper,
      accent: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "SEO Configured Pages",
      value: data.stats.totalPages,
      sub: "Pages & schema settings",
      href: "/admin/pages/",
      icon: FileText,
      accent: "bg-sky-50 text-sky-600",
    },
    {
      label: "Live FAQs",
      value: data.stats.totalFaqs ?? 0,
      sub: "Dynamic accordion & FAQ schema",
      href: "/admin/faqs/",
      icon: HelpCircle,
      accent: "bg-cyan-50 text-cyan-600",
    },
    {
      label: "Reviews & Testimonials",
      value: data.stats.totalReviews ?? 0,
      sub: `${data.stats.pendingReviews ?? 0} pending moderation`,
      href: "/admin/reviews/",
      icon: Star,
      accent: "bg-amber-50 text-amber-600",
    },
    {
      label: "Contact Inquiries",
      value: data.stats.totalInquiries,
      sub: `${data.stats.unreadInquiries} unread messages`,
      href: "/admin/inquiries/",
      icon: Mail,
      accent: "bg-rose-50 text-rose-600",
    },
    {
      label: "Media Assets",
      value: data.stats.totalMedia,
      sub: "Curated & uploaded images",
      href: "/admin/media/",
      icon: ImageIcon,
      accent: "bg-indigo-50 text-indigo-600",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Welcome to LoveCalculator Admin
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Manage blog publications, dynamic FAQs, testimonials, site crawl
            health, and full SEO metadata.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/admin/blogs/new/"
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-xs hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            Write New Article
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              href={card.href}
              className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs transition hover:border-indigo-300 hover:shadow-md"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                    {card.label}
                  </p>
                  <p className="mt-2 text-3xl font-bold text-slate-900">
                    {card.value}
                  </p>
                </div>
                <span
                  className={`flex h-10 w-10 items-center justify-center rounded-xl ${card.accent}`}
                >
                  <Icon className="h-5 w-5" />
                </span>
              </div>
              <p className="mt-3 flex items-center justify-between text-xs text-slate-500">
                <span>{card.sub}</span>
                <ArrowRight className="h-3.5 w-3.5 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-indigo-600" />
              </p>
            </Link>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-base font-semibold text-slate-900">
              Recent Blog Updates
            </h2>
            <Link
              href="/admin/blogs/"
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              View all →
            </Link>
          </div>
          <div className="mt-3 divide-y divide-slate-100">
            {data.recentBlogs.map((blog) => (
              <Link
                key={blog.id}
                href={`/admin/blogs/${blog.id}/`}
                className="-mx-2 flex items-center justify-between gap-3 rounded-lg px-2 py-3 hover:bg-slate-50/70"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-slate-900">
                    {blog.title}
                  </p>
                  <p className="text-xs text-slate-500">
                    {blog.category_name || "Uncategorized"} ·{" "}
                    {new Date(blog.updated_at).toLocaleDateString()}
                  </p>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                    blog.status === "published"
                      ? "bg-emerald-50 text-emerald-700"
                      : blog.status === "scheduled"
                        ? "bg-amber-50 text-amber-700"
                        : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {blog.status}
                </span>
              </Link>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-base font-semibold text-slate-900">
              Recent Admin Activity
            </h2>
            <Link
              href="/admin/activity-logs/"
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              Audit log →
            </Link>
          </div>
          {data.recentActivity.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">
              No activity logged yet.
            </p>
          ) : (
            <div className="mt-3 divide-y divide-slate-100">
              {data.recentActivity.map((log) => (
                <div key={log.id} className="flex items-start gap-3 py-2.5">
                  <Activity className="mt-0.5 h-4 w-4 shrink-0 text-indigo-500" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-slate-800">
                      {log.action}
                    </p>
                    <p className="truncate text-xs text-slate-500">
                      {log.details || log.admin_email}
                    </p>
                  </div>
                  <span className="shrink-0 text-[11px] text-slate-400">
                    {new Date(log.created_at).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
