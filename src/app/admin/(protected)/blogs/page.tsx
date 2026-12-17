"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  CheckCircle2,
  ExternalLink,
  FolderPlus,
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

type BlogRow = {
  id: number;
  wp_post_id: number | null;
  title: string;
  slug: string;
  category_id: number | null;
  category_name: string | null;
  author_name: string;
  status: "draft" | "published" | "scheduled";
  published_at: string | null;
  updated_at: string;
  is_featured: boolean;
  tags: string[];
};

type CategoryRow = {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  blog_count: number;
};

export default function AdminBlogsPage() {
  const [blogs, setBlogs] = useState<BlogRow[]>([]);
  const [categories, setCategories] = useState<CategoryRow[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("published");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<BlogRow | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [catModalOpen, setCatModalOpen] = useState(false);
  const [newCatName, setNewCatName] = useState("");
  const [editingCat, setEditingCat] = useState<{ id: number; name: string } | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  function notify(type: ToastMessage["type"], text: string) {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, type, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }

  async function loadAll() {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (search.trim()) qs.set("search", search.trim());
      if (statusFilter) qs.set("status", statusFilter);
      if (categoryFilter) qs.set("categoryId", categoryFilter);

      const [blogData, catData] = await Promise.all([
        adminFetch<{ blogs: BlogRow[] }>(`/api/blogs?${qs.toString()}`),
        adminFetch<{ categories: CategoryRow[] }>("/api/blogs/categories"),
      ]);
      setBlogs(blogData.blogs);
      setCategories(catData.categories);
    } catch (err) {
      notify(
        "error",
        err instanceof Error ? err.message : "Failed to load blogs",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadAll();
  }, [statusFilter, categoryFilter]);

  async function togglePublish(blog: BlogRow) {
    const nextStatus = blog.status === "published" ? "draft" : "published";
    try {
      await adminFetch(`/api/blogs/${blog.id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: nextStatus }),
      });
      notify("success", `Marked "${blog.title}" as ${nextStatus}.`);
      void loadAll();
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Status update failed");
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await adminFetch(`/api/blogs/${deleteTarget.id}`, { method: "DELETE" });
      notify("success", `Deleted "${deleteTarget.title}".`);
      setDeleteTarget(null);
      void loadAll();
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Delete failed");
    } finally {
      setDeleting(false);
    }
  }

  async function handleCreateCategory() {
    if (!newCatName.trim()) return;
    try {
      await adminFetch("/api/blogs/categories", {
        method: "POST",
        body: JSON.stringify({ name: newCatName.trim() }),
      });
      setNewCatName("");
      notify("success", "Category added.");
      void loadAll();
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Failed to add category");
    }
  }

  async function handleDeleteCategory(id: number) {
    try {
      await adminFetch(`/api/blogs/categories/${id}`, { method: "DELETE" });
      notify("success", "Category removed.");
      void loadAll();
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Delete failed");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Blogs Management</h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Create, edit, schedule, publish, and manage SEO for your articles
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => setCatModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <FolderPlus className="h-4 w-4" />
            Categories ({categories.length})
          </button>
          <Link
            href="/admin/blogs/new/"
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-xs hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            New Blog Post
          </Link>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void loadAll();
          }}
          className="relative flex-1 min-w-[220px]"
        >
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, slug, or author..."
            className="w-full rounded-xl border border-slate-200 py-2 pr-3 pl-9 text-sm outline-none focus:border-indigo-500"
          />
        </form>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
        >
          <option value="">All Statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
          <option value="scheduled">Scheduled</option>
        </select>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={() => void loadAll()}
          className="rounded-xl bg-slate-900 px-3.5 py-2 text-sm font-medium text-white hover:bg-slate-800"
        >
          Filter
        </button>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs">
        {loading ? (
          <div className="flex items-center justify-center py-14 text-slate-500">
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            Loading articles...
          </div>
        ) : blogs.length === 0 ? (
          <div className="py-14 text-center text-sm text-slate-500">
            No matching blog articles found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold tracking-wide text-slate-600 uppercase">
                <tr>
                  <th className="px-4 py-3">Title & Slug</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Author</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {blogs.map((blog) => (
                  <tr key={blog.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3.5 max-w-md">
                      <Link
                        href={`/admin/blogs/${blog.id}/`}
                        className="font-semibold text-slate-900 hover:text-indigo-600"
                      >
                        {blog.title}
                      </Link>
                      <p className="mt-0.5 truncate text-xs text-slate-500">
                        /blog/category/{blog.slug}/
                        {blog.wp_post_id ? " · Legacy WP archive" : ""}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-600">
                      {blog.category_name || "Uncategorized"}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-600">
                      {blog.author_name}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                          blog.status === "published"
                            ? "bg-emerald-50 text-emerald-700"
                            : blog.status === "scheduled"
                              ? "bg-amber-50 text-amber-700"
                              : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {blog.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => void togglePublish(blog)}
                          title={
                            blog.status === "published"
                              ? "Move to Draft"
                              : "Publish Now"
                          }
                          className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                        >
                          {blog.status === "published" ? "Unpublish" : "Publish"}
                        </button>
                        {blog.status === "published" && (
                          <a
                            href={`/blog/category/${blog.slug}/`}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="View Live"
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </a>
                        )}
                        <Link
                          href={`/admin/blogs/${blog.id}/`}
                          title="Edit"
                          className="rounded-lg p-1.5 text-indigo-600 hover:bg-indigo-50"
                        >
                          <Pencil className="h-4 w-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(blog)}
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

      {/* Categories Modal */}
      {catModalOpen && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-semibold text-slate-900">
                Manage Blog Categories
              </h3>
              <button
                type="button"
                onClick={() => setCatModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 flex gap-2">
              <input
                type="text"
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                placeholder="New category name..."
                className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
              />
              <button
                type="button"
                onClick={() => void handleCreateCategory()}
                className="inline-flex items-center gap-1 rounded-xl bg-indigo-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                <CheckCircle2 className="h-4 w-4" />
                Add
              </button>
            </div>

            <div className="mt-4 max-h-64 divide-y divide-slate-100 overflow-y-auto">
              {categories.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between gap-2 py-2.5 text-sm"
                >
                  {editingCat?.id === c.id ? (
                    <div className="flex flex-1 items-center gap-2">
                      <input
                        type="text"
                        value={editingCat.name}
                        onChange={(e) =>
                          setEditingCat({ id: c.id, name: e.target.value })
                        }
                        className="flex-1 rounded-lg border border-indigo-300 px-2.5 py-1 text-sm outline-none"
                      />
                      <button
                        type="button"
                        onClick={async () => {
                          if (!editingCat.name.trim()) return;
                          try {
                            await adminFetch("/api/blogs/categories", {
                              method: "PUT",
                              body: JSON.stringify({
                                id: c.id,
                                newName: editingCat.name.trim(),
                              }),
                            });
                            setEditingCat(null);
                            notify("success", "Category renamed.");
                            void loadAll();
                          } catch (err) {
                            notify(
                              "error",
                              err instanceof Error
                                ? err.message
                                : "Rename failed",
                            );
                          }
                        }}
                        className="rounded-lg bg-indigo-600 px-2.5 py-1 text-xs font-semibold text-white"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingCat(null)}
                        className="rounded-lg border border-slate-200 px-2 py-1 text-xs text-slate-600"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <>
                      <div>
                        <p className="font-medium text-slate-900">{c.name}</p>
                        <p className="text-xs text-slate-500">
                          /{c.slug} · {c.blog_count} posts
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() =>
                            setEditingCat({ id: c.id, name: c.name })
                          }
                          className="rounded-lg p-1.5 text-indigo-600 hover:bg-indigo-50"
                          title="Rename category"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeleteCategory(c.id)}
                          className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                          title="Delete category"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Blog Post"
        message={`Are you sure you want to permanently delete "${deleteTarget?.title}"? This removes it from MySQL and the live site.`}
        confirmLabel="Delete Blog"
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
