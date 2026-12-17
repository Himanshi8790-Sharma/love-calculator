"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  CheckCircle2,
  Loader2,
  Plus,
  Star,
  Trash2,
  X,
  XCircle,
} from "lucide-react";
import {
  ConfirmDialog,
  ToastStack,
  type ToastMessage,
} from "@/components/admin/AdminFeedback";
import { adminFetch } from "@/lib/adminApi";

type ReviewRow = {
  id: number;
  author_name: string;
  role_or_context: string;
  quote: string;
  rating: number;
  page_key: string;
  status: "pending" | "approved" | "rejected";
  created_at: string;
};

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<ReviewRow[]>([]);
  const [filter, setFilter] = useState<
    "all" | "pending" | "approved" | "rejected"
  >("all");
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState<number | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [authorName, setAuthorName] = useState("");
  const [roleOrContext, setRoleOrContext] = useState("Love Mode User");
  const [quote, setQuote] = useState("");
  const [rating, setRating] = useState(5);
  const [pageKey, setPageKey] = useState("home");
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<ReviewRow | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  function notify(type: ToastMessage["type"], text: string) {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, type, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }

  async function loadReviews() {
    setLoading(true);
    try {
      const data = await adminFetch<{ reviews: ReviewRow[] }>("/api/reviews");
      setReviews(data.reviews);
    } catch (err) {
      notify(
        "error",
        err instanceof Error ? err.message : "Failed to load reviews",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadReviews();
  }, []);

  async function updateStatus(
    id: number,
    status: "pending" | "approved" | "rejected",
  ) {
    setActionId(id);
    try {
      await adminFetch(`/api/reviews/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      setReviews((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status } : r)),
      );
      notify("success", `Review marked as ${status}.`);
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Update failed");
    } finally {
      setActionId(null);
    }
  }

  async function addReview(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await adminFetch<{ reviews: ReviewRow[] }>("/api/reviews", {
        method: "POST",
        body: JSON.stringify({
          authorName,
          roleOrContext,
          quote,
          rating,
          pageKey,
          status: "approved",
        }),
      });
      setReviews(res.reviews);
      setModalOpen(false);
      setAuthorName("");
      setQuote("");
      notify("success", "Testimonial added & published live!");
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await adminFetch(`/api/reviews/${deleteTarget.id}`, {
        method: "DELETE",
      });
      setReviews((prev) => prev.filter((r) => r.id !== deleteTarget.id));
      setDeleteTarget(null);
      notify("success", "Review deleted.");
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Delete failed");
    } finally {
      setDeleting(false);
    }
  }

  const filtered = reviews.filter(
    (r) => filter === "all" || r.status === filter,
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Reviews & Testimonials Moderation
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Approve, reject, add, or remove user reviews shown across the public
            testimonial carousels
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-xs hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" />
          Add Testimonial
        </button>
      </div>

      <div className="flex flex-wrap gap-2 rounded-2xl border border-slate-200 bg-white p-3 shadow-2xs">
        {(["all", "pending", "approved", "rejected"] as const).map((tab) => {
          const count =
            tab === "all"
              ? reviews.length
              : reviews.filter((r) => r.status === tab).length;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold capitalize transition ${
                filter === tab
                  ? "bg-slate-900 text-white"
                  : "bg-slate-50 text-slate-700 hover:bg-slate-100"
              }`}
            >
              {tab} ({count})
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white py-14 text-slate-500">
          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
          Loading reviews...
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white py-14 text-center text-sm text-slate-500">
          No reviews in this filter.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((rev) => (
            <div
              key={rev.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      {rev.author_name}
                    </p>
                    <p className="text-xs text-slate-500">
                      {rev.role_or_context} · page: {rev.page_key}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                      rev.status === "approved"
                        ? "bg-emerald-50 text-emerald-700"
                        : rev.status === "pending"
                          ? "bg-amber-100 text-amber-800"
                          : "bg-rose-50 text-rose-700"
                    }`}
                  >
                    {rev.status}
                  </span>
                </div>

                <div className="mt-2 flex items-center gap-0.5 text-amber-500">
                  {Array.from({ length: rev.rating }).map((_, i) => (
                    <Star key={i} className="h-3.5 w-3.5 fill-current" />
                  ))}
                </div>

                <p className="mt-2.5 text-sm leading-relaxed text-slate-700">
                  “{rev.quote}”
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                <div className="flex gap-2">
                  {rev.status !== "approved" && (
                    <button
                      type="button"
                      disabled={actionId === rev.id}
                      onClick={() => void updateStatus(rev.id, "approved")}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Approve
                    </button>
                  )}
                  {rev.status !== "rejected" && (
                    <button
                      type="button"
                      disabled={actionId === rev.id}
                      onClick={() => void updateStatus(rev.id, "rejected")}
                      className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 hover:bg-amber-100"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      Reject
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setDeleteTarget(rev)}
                  className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                  title="Delete Review"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/60 p-4">
          <form
            onSubmit={addReview}
            className="w-full max-w-md space-y-4 rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">
                Add Approved Testimonial
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Author Name *
              </label>
              <input
                type="text"
                required
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="e.g. Priya & Aarav"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Mode / Context
                </label>
                <input
                  type="text"
                  value={roleOrContext}
                  onChange={(e) => setRoleOrContext(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Page Placement
                </label>
                <select
                  value={pageKey}
                  onChange={(e) => setPageKey(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
                >
                  <option value="home">Home Page</option>
                  <option value="about-us">About Us</option>
                  <option value="how-it-works">How It Works</option>
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Star Rating
              </label>
              <select
                value={rating}
                onChange={(e) => setRating(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
              >
                <option value={5}>5 Stars</option>
                <option value={4}>4 Stars</option>
                <option value={3}>3 Stars</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Review Text *
              </label>
              <textarea
                rows={3}
                required
                value={quote}
                onChange={(e) => setQuote(e.target.value)}
                placeholder="Write review quote..."
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                {saving ? "Saving..." : "Publish Review"}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Testimonial"
        message={`Delete review from "${deleteTarget?.author_name}" permanently?`}
        confirmLabel="Delete Review"
        loading={deleting}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setDeleteTarget(null)}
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
