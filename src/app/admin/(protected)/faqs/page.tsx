"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  ArrowDown,
  ArrowUp,
  Loader2,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import {
  ConfirmDialog,
  ToastStack,
  type ToastMessage,
} from "@/components/admin/AdminFeedback";
import { adminFetch } from "@/lib/adminApi";

type FaqRow = {
  id: number;
  page_key: string;
  question: string;
  answer: string;
  sort_order: number;
  is_active: boolean;
};

const PAGE_SCOPE_OPTIONS = [
  { value: "home", label: "Home Page (/)" },
  { value: "faq", label: "FAQ Hub (/faq/)" },
  { value: "about-us", label: "About Us (/about-us/)" },
  { value: "how-it-works", label: "How It Works (/how-it-works/)" },
  { value: "zodiac-compatibility", label: "Zodiac Compatibility" },
  { value: "flames-calculator", label: "FLAMES Calculator" },
];

export default function AdminFaqsPage() {
  const [faqs, setFaqs] = useState<FaqRow[]>([]);
  const [search, setSearch] = useState("");
  const [scopeFilter, setScopeFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [pageKey, setPageKey] = useState("home");
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [isActive, setIsActive] = useState(true);

  const [deleteTarget, setDeleteTarget] = useState<FaqRow | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  function notify(type: ToastMessage["type"], text: string) {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, type, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }

  async function loadFaqs() {
    setLoading(true);
    try {
      const data = await adminFetch<{ faqs: FaqRow[] }>("/api/faqs");
      setFaqs(data.faqs);
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Failed to load FAQs");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadFaqs();
  }, []);

  function openAdd() {
    setEditId(null);
    setPageKey(scopeFilter !== "all" ? scopeFilter : "home");
    setQuestion("");
    setAnswer("");
    setIsActive(true);
    setModalOpen(true);
  }

  function openEdit(item: FaqRow) {
    setEditId(item.id);
    setPageKey(item.page_key);
    setQuestion(item.question);
    setAnswer(item.answer);
    setIsActive(item.is_active);
    setModalOpen(true);
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await adminFetch<{ faqs: FaqRow[] }>("/api/faqs", {
        method: editId ? "PUT" : "POST",
        body: JSON.stringify({
          id: editId,
          pageKey,
          question,
          answer,
          isActive,
        }),
      });
      setFaqs(res.faqs);
      setModalOpen(false);
      notify("success", editId ? "FAQ updated!" : "New FAQ added!");
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Failed to save FAQ");
    } finally {
      setSaving(false);
    }
  }

  async function handleMove(index: number, direction: "up" | "down") {
    const target = direction === "up" ? index - 1 : index + 1;
    if (target < 0 || target >= filtered.length) return;

    const currentItem = filtered[index];
    const swapItem = filtered[target];
    const reordered = [...faqs];
    const i1 = reordered.findIndex((f) => f.id === currentItem.id);
    const i2 = reordered.findIndex((f) => f.id === swapItem.id);
    if (i1 < 0 || i2 < 0) return;

    const [moved] = reordered.splice(i1, 1);
    reordered.splice(i2, 0, moved);
    setFaqs(reordered);

    try {
      await adminFetch("/api/faqs", {
        method: "PATCH",
        body: JSON.stringify({ orderedIds: reordered.map((f) => f.id) }),
      });
      notify("success", "FAQ order updated.");
    } catch {
      void loadFaqs();
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await adminFetch<{ faqs: FaqRow[] }>(
        `/api/faqs?id=${encodeURIComponent(deleteTarget.id)}`,
        { method: "DELETE" },
      );
      setFaqs(res.faqs);
      setDeleteTarget(null);
      notify("success", "FAQ deleted.");
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Delete failed");
    } finally {
      setDeleting(false);
    }
  }

  const filtered = faqs.filter((f) => {
    const matchScope = scopeFilter === "all" || f.page_key === scopeFilter;
    const q = search.trim().toLowerCase();
    const matchQ =
      !q ||
      f.question.toLowerCase().includes(q) ||
      f.answer.toLowerCase().includes(q);
    return matchScope && matchQ;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">FAQ Management</h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Manage live Frequently Asked Questions across homepage, calculator
            pages, and FAQPage JSON-LD schema
          </p>
        </div>

        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-xs hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" />
          Add FAQ Question
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search FAQ questions or answers..."
            className="w-full rounded-xl border border-slate-200 py-2 pr-3 pl-9 text-sm outline-none focus:border-indigo-500"
          />
        </div>

        <select
          value={scopeFilter}
          onChange={(e) => setScopeFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
        >
          <option value="all">All Pages ({faqs.length})</option>
          {PAGE_SCOPE_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-3">
        {loading ? (
          <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white py-14 text-slate-500">
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            Loading FAQs...
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white py-14 text-center text-sm text-slate-500">
            No FAQs match your filter.
          </div>
        ) : (
          filtered.map((item, idx) => (
            <div
              key={item.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div className="mb-1.5 flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700">
                      {item.page_key}
                    </span>
                    {!item.is_active && (
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                        Hidden
                      </span>
                    )}
                  </div>
                  <h3 className="text-sm font-bold text-slate-900">
                    {item.question}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    {item.answer}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => void handleMove(idx, "up")}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30"
                    title="Move Up"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === filtered.length - 1}
                    onClick={() => void handleMove(idx, "down")}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30"
                    title="Move Down"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    className="rounded-lg p-1.5 text-indigo-600 hover:bg-indigo-50"
                    title="Edit FAQ"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(item)}
                    className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                    title="Delete FAQ"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/60 p-4">
          <form
            onSubmit={handleSave}
            className="w-full max-w-lg space-y-4 rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">
                {editId ? "Edit FAQ Question" : "Add New FAQ Question"}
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
                Target Page
              </label>
              <select
                value={pageKey}
                onChange={(e) => setPageKey(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
              >
                {PAGE_SCOPE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Question *
              </label>
              <input
                type="text"
                required
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Enter question..."
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Answer *
              </label>
              <textarea
                rows={4}
                required
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder="Write a helpful, clear answer..."
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
              />
            </div>

            <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="h-4 w-4 accent-indigo-600"
              />
              Visible on live public website & FAQPage Schema
            </label>

            <div className="flex justify-end gap-2 pt-2">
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
                {saving ? "Saving..." : editId ? "Save Changes" : "Create FAQ"}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete FAQ Question"
        message={`Delete FAQ "${deleteTarget?.question}" permanently?`}
        confirmLabel="Delete FAQ"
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
