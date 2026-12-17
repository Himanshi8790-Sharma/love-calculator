"use client";

import { useEffect, useState } from "react";
import { Activity, Loader2, Search } from "lucide-react";
import { adminFetch } from "@/lib/adminApi";

type ActivityLog = {
  id: number;
  admin_email: string | null;
  action: string;
  entity_type: string | null;
  entity_id: string | null;
  details: string | null;
  ip_address: string | null;
  created_at: string;
};

export default function AdminActivityLogsPage() {
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadLogs(q = "") {
    setLoading(true);
    setError("");
    try {
      const res = await adminFetch<{ logs: ActivityLog[] }>(
        `/api/activity-logs${q.trim() ? `?search=${encodeURIComponent(q.trim())}` : ""}`,
      );
      setLogs(res.logs);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load activity logs",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadLogs("");
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Activity Logs</h1>
        <p className="mt-0.5 text-sm text-slate-500">
          Audit trail of authentication events, content edits, SEO updates,
          and media changes
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void loadLogs(search);
        }}
        className="flex gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs"
      >
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by action, details, or admin email..."
            className="w-full rounded-xl border border-slate-200 py-2 pr-3 pl-9 text-sm outline-none focus:border-indigo-500"
          />
        </div>
        <button
          type="submit"
          className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
        >
          Filter
        </button>
      </form>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs">
        {loading ? (
          <div className="flex items-center justify-center py-14 text-slate-500">
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            Loading audit logs...
          </div>
        ) : logs.length === 0 ? (
          <div className="py-14 text-center text-sm text-slate-500">
            No matching activity events recorded.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 font-semibold text-slate-600 uppercase">
                <tr>
                  <th className="px-4 py-3">Action</th>
                  <th className="px-4 py-3">Details</th>
                  <th className="px-4 py-3">Admin</th>
                  <th className="px-4 py-3">IP</th>
                  <th className="px-4 py-3">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-semibold text-slate-900">
                      <span className="inline-flex items-center gap-1.5">
                        <Activity className="h-3.5 w-3.5 text-indigo-500" />
                        {log.action}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      {log.details || `${log.entity_type} #${log.entity_id}`}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {log.admin_email || "System"}
                    </td>
                    <td className="px-4 py-3 font-mono text-slate-500">
                      {log.ip_address || "—"}
                    </td>
                    <td className="px-4 py-3 text-slate-500">
                      {new Date(log.created_at).toLocaleString()}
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
