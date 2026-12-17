"use client";

import { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Monitor,
  Smartphone,
} from "lucide-react";

type SerpPreviewProps = {
  title: string;
  description: string;
  url: string;
  focusKeyword?: string;
  contentText?: string;
  ogImage?: string;
  ogTitle?: string;
  ogDescription?: string;
};

export function SerpPreviewPanel({
  title,
  description,
  url,
  focusKeyword = "",
  contentText = "",
  ogImage = "",
  ogTitle,
  ogDescription,
}: SerpPreviewProps) {
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");

  const cleanTitle = title.trim() || "Untitled Page | LoveCalculator";
  const cleanDesc =
    description.trim() ||
    "Add a compelling meta description between 110 and 160 characters to improve click-through rate in Google search results.";
  const cleanUrl = url.trim() || "https://lovecalculatorname.com.co/";

  const titleLen = title.trim().length;
  const descLen = description.trim().length;

  const titleOk = titleLen >= 30 && titleLen <= 60;
  const descOk = descLen >= 110 && descLen <= 160;
  const kw = focusKeyword.trim().toLowerCase();
  const kwInTitle = kw ? cleanTitle.toLowerCase().includes(kw) : true;
  const kwInDesc = kw ? cleanDesc.toLowerCase().includes(kw) : true;
  const kwInBody =
    kw && contentText ? contentText.toLowerCase().includes(kw) : true;
  const hasOgImage = Boolean(ogImage.trim());

  const checks = [
    {
      label: `SEO Title length (${titleLen}/60 chars — ideal 30–60)`,
      ok: titleOk,
      warn: titleLen === 0 ? "Missing SEO title" : titleLen > 60 ? "May truncate in SERP" : "Too short",
    },
    {
      label: `Meta Description length (${descLen}/160 chars — ideal 110–160)`,
      ok: descOk,
      warn:
        descLen === 0
          ? "Missing meta description"
          : descLen > 160
            ? "May truncate in SERP"
            : "Add more descriptive detail",
    },
    {
      label: kw
        ? `Focus keyword "${focusKeyword}" in SEO title`
        : "Focus keyword configured",
      ok: Boolean(kw) && kwInTitle,
      warn: kw ? "Missing in SEO title" : "No focus keyword set",
    },
    {
      label: kw
        ? `Focus keyword "${focusKeyword}" in meta description`
        : "Focus keyword present in meta description",
      ok: Boolean(kw) && kwInDesc,
      warn: kw ? "Missing in meta description" : "No focus keyword set",
    },
    ...(contentText
      ? [
          {
            label: `Focus keyword appears in body content`,
            ok: Boolean(kw) && kwInBody,
            warn: kw ? "Add keyword naturally in content" : "Set focus keyword",
          },
        ]
      : []),
    {
      label: "Open Graph / Social sharing image assigned",
      ok: hasOgImage,
      warn: "No OG image configured",
    },
  ];

  const passedCount = checks.filter((c) => c.ok).length;
  const seoScore = Math.round((passedCount / checks.length) * 100);

  return (
    <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="text-sm font-semibold text-slate-900">
            Search & Social Preview
          </h4>
          <p className="text-xs text-slate-500">
            Live SERP appearance and On-Page SEO health score
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
              seoScore >= 80
                ? "bg-emerald-100 text-emerald-800"
                : seoScore >= 50
                  ? "bg-amber-100 text-amber-800"
                  : "bg-rose-100 text-rose-800"
            }`}
          >
            SEO Score: {seoScore}/100
          </span>
          <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5">
            <button
              type="button"
              onClick={() => setDevice("desktop")}
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium ${
                device === "desktop"
                  ? "bg-slate-900 text-white"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Monitor className="h-3.5 w-3.5" />
              Desktop
            </button>
            <button
              type="button"
              onClick={() => setDevice("mobile")}
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium ${
                device === "mobile"
                  ? "bg-slate-900 text-white"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Smartphone className="h-3.5 w-3.5" />
              Mobile
            </button>
          </div>
        </div>
      </div>

      {/* SERP Mockup Card */}
      <div
        className={`rounded-xl border border-slate-200 bg-white p-4 shadow-2xs ${
          device === "mobile" ? "max-w-[360px]" : "w-full"
        }`}
      >
        <div className="flex items-center gap-2 text-xs text-slate-600">
          <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-rose-100 text-[10px] font-bold text-rose-700">
            L
          </span>
          <div className="min-w-0">
            <p className="truncate font-medium text-slate-800">LoveCalculator</p>
            <p className="truncate text-[11px] text-slate-500">{cleanUrl}</p>
          </div>
        </div>
        <p className="mt-1.5 line-clamp-2 text-[17px] leading-snug font-medium text-[#1a0dab]">
          {cleanTitle}
        </p>
        <p className="mt-1 line-clamp-3 text-[13px] leading-relaxed text-[#4d5156]">
          {cleanDesc}
        </p>
      </div>

      {/* Length Bars */}
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <div className="mb-1 flex justify-between text-xs">
            <span className="font-medium text-slate-700">Title Length</span>
            <span className={titleOk ? "text-emerald-700" : "text-amber-700"}>
              {titleLen} / 60
            </span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-slate-200">
            <div
              className={`h-full transition-all ${
                titleLen > 65
                  ? "bg-rose-500"
                  : titleOk
                    ? "bg-emerald-500"
                    : "bg-amber-500"
              }`}
              style={{ width: `${Math.min(100, (titleLen / 65) * 100)}%` }}
            />
          </div>
        </div>
        <div>
          <div className="mb-1 flex justify-between text-xs">
            <span className="font-medium text-slate-700">
              Description Length
            </span>
            <span className={descOk ? "text-emerald-700" : "text-amber-700"}>
              {descLen} / 160
            </span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-slate-200">
            <div
              className={`h-full transition-all ${
                descLen > 165
                  ? "bg-rose-500"
                  : descOk
                    ? "bg-emerald-500"
                    : "bg-amber-500"
              }`}
              style={{ width: `${Math.min(100, (descLen / 165) * 100)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Checklist */}
      <ul className="space-y-1.5 pt-1">
        {checks.map((check) => (
          <li
            key={check.label}
            className="flex items-start gap-2 text-xs leading-snug"
          >
            {check.ok ? (
              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
            ) : (
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
            )}
            <span className={check.ok ? "text-slate-700" : "text-slate-900"}>
              {check.label}
              {!check.ok && (
                <span className="ml-1.5 text-amber-700">({check.warn})</span>
              )}
            </span>
          </li>
        ))}
      </ul>

      {/* Real-Time Social Media Card Preview */}
      <div className="pt-2">
        <p className="mb-2 text-xs font-semibold text-slate-700">
          Social Media Card Preview (Facebook / X / WhatsApp / LinkedIn)
        </p>
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs">
          <div className="aspect-[16/9] max-h-48 w-full overflow-hidden bg-slate-100">
            {ogImage ? (
              <img
                src={ogImage}
                alt={ogTitle || cleanTitle}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-xs text-slate-400">
                No OG Image assigned
              </div>
            )}
          </div>
          <div className="space-y-1 p-3.5">
            <p className="text-[10px] font-bold tracking-wider text-slate-500 uppercase">
              LOVECALCULATORNAME.COM.CO
            </p>
            <p className="line-clamp-1 text-sm font-bold text-slate-900">
              {ogTitle || cleanTitle}
            </p>
            <p className="line-clamp-2 text-xs text-slate-600">
              {ogDescription || cleanDesc}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
