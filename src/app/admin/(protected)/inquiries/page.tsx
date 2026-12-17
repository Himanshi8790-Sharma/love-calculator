"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Eye,
  Loader2,
  MailOpen,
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

type InquiryRow = {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  topic: string;
  message: string;
  status: "unread" | "read" | "archived";
  admin_notes: string | null;
  created_at: string;
};

export default function AdminInquiriesPage() {
  const [inquiries, setInquiries] = useState<InquiryRow[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<InquiryRow | null>(null);
  const [notes, setNotes] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<InquiryRow | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  function notify(type: ToastMessage["type"], text: string) {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, type, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }

  async function loadInquiries() {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (search.trim()) qs.set("search", search.trim());
      if (statusFilter) qs.set("status", statusFilter);
      const data = await adminFetch<{ inquiries: InquiryRow[] }>(
        `/api/inquiries?${qs.toString()}`,
      );
      setInquiries(data.inquiries);
    } catch (err) {
      notify(
        "error",
        err instanceof Error ? err.message : "Failed to load inquiries",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadInquiries();
  }, [statusFilter]);

  async function updateStatus(
    item: InquiryRow,
    status: InquiryRow["status"],
    adminNotes?: string,
  ) {
    try {
      await adminFetch(`/api/inquiries/${item.id}`, {
        method: "PATCH",
        body: JSON.stringify({ status, adminNotes }),
      });
      notify("success", `Updated inquiry #${item.id} (${status}).`);
      void loadInquiries();
      if (selected?.id === item.id) {
        setSelected({
          ...item,
          status,
          admin_notes: adminNotes ?? item.admin_notes,
        });
      }
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Update failed");
    }
  }

  async function openInquiry(item: InquiryRow) {
    setSelected(item);
    setNotes(item.admin_notes || "");
    if (item.status === "unread") {
      void updateStatus(item, "read");
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await adminFetch(`/api/inquiries/${deleteTarget.id}`, {
        method: "DELETE",
      });
      notify("success", `Deleted inquiry from ${deleteTarget.first_name}.`);
      if (selected?.id === deleteTarget.id) setSelected(null);
      setDeleteTarget(null);
      void loadInquiries();
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Delete failed");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Contact Inquiries</h1>
        <p className="mt-0.5 text-sm text-slate-500">
          Messages submitted through the public Contact Us form stored in MySQL
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void loadInquiries();
          }}
          className="relative flex-1 min-w-[220px]"
        >
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by sender name, email, topic, or message..."
            className="w-full rounded-xl border border-slate-200 py-2 pr-3 pl-9 text-sm outline-none focus:border-indigo-500"
          />
        </form>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
        >
          <option value="">All Statuses</option>
          <option value="unread">Unread</option>
          <option value="read">Read</option>
          <option value="archived">Archived</option>
        </select>

        <button
          type="button"
          onClick={() => void loadInquiries()}
          className="rounded-xl bg-slate-900 px-3.5 py-2 text-sm font-medium text-white hover:bg-slate-800"
        >
          Search
        </button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs">
        {loading ? (
          <div className="flex items-center justify-center py-14 text-slate-500">
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            Loading inquiries...
          </div>
        ) : inquiries.length === 0 ? (
          <div className="py-14 text-center text-sm text-slate-500">
            No contact inquiries found yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 uppercase">
                <tr>
                  <th className="px-4 py-3">Sender</th>
                  <th className="px-4 py-3">Topic</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {inquiries.map((inq) => (
                  <tr
                    key={inq.id}
                    className={`hover:bg-slate-50/70 ${
                      inq.status === "unread" ? "bg-indigo-50/30" : ""
                    }`}
                  >
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-slate-900">
                        {inq.first_name} {inq.last_name}
                      </p>
                      <p className="text-xs text-slate-500">{inq.email}</p>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-700">
                      {inq.topic}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-500">
                      {new Date(inq.created_at).toLocaleString()}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                          inq.status === "unread"
                            ? "bg-amber-100 text-amber-800"
                            : inq.status === "read"
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {inq.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => void openInquiry(inq)}
                          className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            void updateStatus(
                              inq,
                              inq.status === "unread" ? "read" : "unread",
                            )
                          }
                          title="Toggle Read/Unread"
                          className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100"
                        >
                          <MailOpen className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(inq)}
                          title="Delete"
                          className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {selected && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  {selected.first_name} {selected.last_name}
                </h3>
                <p className="text-xs text-slate-500">
                  {selected.email} · {selected.topic}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-800 whitespace-pre-wrap">
              {selected.message}
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Internal Admin Notes
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Optional follow-up note..."
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
              />
            </div>

            <div className="flex flex-wrap justify-between gap-2 pt-1">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() =>
                    void updateStatus(
                      selected,
                      selected.status === "unread" ? "read" : "unread",
                      notes,
                    )
                  }
                  className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Mark as {selected.status === "unread" ? "Read" : "Unread"}
                </button>
                <button
                  type="button"
                  onClick={() => void updateStatus(selected, "archived", notes)}
                  className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Archive
                </button>
              </div>

              <button
                type="button"
                onClick={() =>
                  void updateStatus(selected, selected.status, notes)
                }
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                <CheckCircle2 className="h-4 w-4" />
                Save Notes
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Inquiry"
        message={`Delete the inquiry from "${deleteTarget?.first_name} ${deleteTarget?.last_name}" permanently?`}
        confirmLabel="Delete Inquiry"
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
