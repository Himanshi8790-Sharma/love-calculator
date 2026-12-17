"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { ArrowLeft, KeyRound, Mail } from "lucide-react";
import { adminFetch } from "@/lib/adminApi";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [hydrated, setHydrated] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setHydrated(true);
  }, []);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [devResetPath, setDevResetPath] = useState("");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setMessage("");
    setDevResetPath("");
    setLoading(true);
    try {
      const data = await adminFetch<{
        ok: boolean;
        message: string;
        devResetPath?: string;
      }>("/api/auth/forgot-password", {
        method: "POST",
        body: JSON.stringify({ email }),
      });
      setMessage(data.message);
      if (data.devResetPath) setDevResetPath(data.devResetPath);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not process password reset request.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-7 shadow-2xl">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
            <KeyRound className="h-5 w-5" />
          </span>
          <div>
            <h1 className="text-lg font-bold text-white">Reset Password</h1>
            <p className="text-xs text-slate-400">
              Enter your administrator email to generate a reset link
            </p>
          </div>
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
            {error}
          </div>
        )}
        {message && (
          <div className="mt-4 space-y-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-200">
            <p>{message}</p>
            {devResetPath && (
              <p className="pt-1">
                Development reset link:{" "}
                <Link
                  href={devResetPath}
                  className="font-semibold underline text-white"
                >
                  Open Reset Password Form →
                </Link>
              </p>
            )}
          </div>
        )}

        <form method="post" onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="reset-email"
              className="mb-1.5 block text-xs font-semibold tracking-wide text-slate-300 uppercase"
            >
              Admin Email
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                id="reset-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@example.com"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2.5 pr-4 pl-10 text-sm text-white placeholder-slate-500 outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <button
            type={hydrated ? "submit" : "button"}
            disabled={loading || !hydrated}
            className="w-full rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-60"
          >
            {loading ? "Generating Reset Link..." : "Request Password Reset"}
          </button>
        </form>

        <div className="mt-6 border-t border-slate-800 pt-4 text-center">
          <Link
            href="/admin/login/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
