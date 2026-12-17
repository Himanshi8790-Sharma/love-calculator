"use client";

import { useEffect, useState } from "react";
import {
  Check,
  Copy,
  Loader2,
  Pencil,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import {
  ConfirmDialog,
  ToastStack,
  type ToastMessage,
} from "@/components/admin/AdminFeedback";
import { adminFetch } from "@/lib/adminApi";

type MediaRow = {
  id: number;
  filename: string;
  original_name: string;
  file_url: string;
  mime_type: string;
  file_size: number;
  alt_text: string | null;
  created_at: string;
};

function formatBytes(bytes: number) {
  if (!bytes) return "0 KB";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function AdminMediaLibraryPage() {
  const [items, setItems] = useState<MediaRow[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [editing, setEditing] = useState<MediaRow | null>(null);
  const [editFilename, setEditFilename] = useState("");
  const [editAlt, setEditAlt] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<MediaRow | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  function notify(type: ToastMessage["type"], text: string) {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, type, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }

  async function loadMedia(q = search) {
    setLoading(true);
    try {
      const data = await adminFetch<{ media: MediaRow[] }>(
        `/api/media${q.trim() ? `?search=${encodeURIComponent(q.trim())}` : ""}`,
      );
      setItems(data.media);
    } catch (err) {
      notify(
        "error",
        err instanceof Error ? err.message : "Failed to load media library",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadMedia("");
  }, []);

  async function handleUpload(file: File) {
    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("altText", file.name.replace(/\.[^.]+$/, ""));
      await adminFetch("/api/media/upload", {
        method: "POST",
        body: form,
      });
      notify("success", `Uploaded ${file.name}`);
      void loadMedia();
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  async function saveEdit() {
    if (!editing) return;
    try {
      await adminFetch(`/api/media/${editing.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          filename: editFilename,
          altText: editAlt,
        }),
      });
      notify("success", "Media metadata updated.");
      setEditing(null);
      void loadMedia();
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Update failed");
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await adminFetch(`/api/media/${deleteTarget.id}`, { method: "DELETE" });
      notify("success", `Removed ${deleteTarget.filename}`);
      setDeleteTarget(null);
      void loadMedia();
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Delete failed");
    } finally {
      setDeleting(false);
    }
  }

  async function copyUrl(item: MediaRow) {
    await navigator.clipboard.writeText(item.file_url);
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 1800);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Media Library</h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Upload, search, copy URLs, and manage image alt text (max 5 MB: JPG,
            PNG, WebP, GIF, AVIF)
          </p>
        </div>

        <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-xs hover:bg-indigo-700">
          {uploading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Upload className="h-4 w-4" />
          )}
          <span>{uploading ? "Uploading..." : "Upload Image"}</span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
            className="hidden"
            disabled={uploading}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void handleUpload(file);
              e.target.value = "";
            }}
          />
        </label>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void loadMedia(search);
        }}
        className="flex gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs"
      >
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by filename or alt text..."
            className="w-full rounded-xl border border-slate-200 py-2 pr-3 pl-9 text-sm outline-none focus:border-indigo-500"
          />
        </div>
        <button
          type="submit"
          className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
        >
          Search
        </button>
      </form>

      {loading ? (
        <div className="flex items-center justify-center py-16 text-slate-500">
          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
          Loading media files...
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white py-14 text-center text-sm text-slate-500">
          No images match your search.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs"
            >
              <div className="aspect-[16/10] w-full bg-slate-100">
                <img
                  src={item.file_url}
                  alt={item.alt_text || item.filename}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex flex-1 flex-col justify-between p-4 space-y-3">
                <div>
                  <p className="truncate text-sm font-semibold text-slate-900">
                    {item.filename}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {item.mime_type} · {formatBytes(item.file_size)}
                  </p>
                  <p className="mt-1.5 line-clamp-2 text-xs text-slate-600">
                    Alt: {item.alt_text || "—"}
                  </p>
                </div>

                <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                  <button
                    type="button"
                    onClick={() => void copyUrl(item)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    {copiedId === item.id ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Copy URL
                      </>
                    )}
                  </button>

                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setEditing(item);
                        setEditFilename(item.filename);
                        setEditAlt(item.alt_text || "");
                      }}
                      className="rounded-lg p-1.5 text-indigo-600 hover:bg-indigo-50"
                      title="Edit Filename & Alt Text"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(item)}
                      className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                      title="Delete Media"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {editing && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-900">
                Edit Media Details
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Filename Label
              </label>
              <input
                type="text"
                value={editFilename}
                onChange={(e) => setEditFilename(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Image Alt Text
              </label>
              <textarea
                rows={2}
                value={editAlt}
                onChange={(e) => setEditAlt(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void saveEdit()}
                className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Media File"
        message={`Remove "${deleteTarget?.filename}" from the Media Library? Uploaded files under /uploads/ will also be removed from disk.`}
        confirmLabel="Delete Image"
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
