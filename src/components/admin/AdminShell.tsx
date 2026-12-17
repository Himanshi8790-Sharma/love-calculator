"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  Activity,
  ChevronDown,
  ExternalLink,
  FilePlus2,
  FileText,
  Globe,
  HelpCircle,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Newspaper,
  SearchCheck,
  Settings,
  SlidersHorizontal,
  Sparkles,
  Star,
  UserCog,
  X,
} from "lucide-react";
import { adminFetch } from "@/lib/adminApi";
import type { ServerAdminSession } from "@/lib/adminServerAuth";
import { HeartIcon } from "@/components/icons/HeartIcon";

const NAV_ITEMS = [
  { href: "/admin/", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/blogs/", label: "Blog Articles", icon: Newspaper, exact: true },
  { href: "/admin/blogs/new/", label: "Write New Article", icon: FilePlus2 },
  { href: "/admin/pages/", label: "Pages Management", icon: FileText },
  { href: "/admin/media/", label: "Media Library", icon: ImageIcon },
  { href: "/admin/seo/global/", label: "Global Site SEO", icon: Globe },
  { href: "/admin/seo/pages/", label: "Page-by-Page SEO", icon: SearchCheck },
  {
    href: "/admin/seo/technical/",
    label: "Technical SEO",
    icon: SlidersHorizontal,
  },
  { href: "/admin/crawl/", label: "Site Crawl & Health", icon: Sparkles },
  { href: "/admin/faqs/", label: "FAQ Management", icon: HelpCircle },
  { href: "/admin/reviews/", label: "Reviews Moderation", icon: Star },
  { href: "/admin/inquiries/", label: "Contact Inquiries", icon: Mail },
  { href: "/admin/activity-logs/", label: "Activity Logs", icon: Activity },
  { href: "/admin/settings/", label: "Admin Settings", icon: Settings },
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return (parts[0]?.slice(0, 2) || "LA").toUpperCase();
}

export function AdminShell({
  initialAdmin,
  children,
}: {
  initialAdmin: ServerAdminSession;
  children: React.ReactNode;
}) {
  const pathname = usePathname() || "/admin/";
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const profileDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        profileDropdownRef.current &&
        !profileDropdownRef.current.contains(event.target as Node)
      ) {
        setProfileMenuOpen(false);
      }
    }
    if (profileMenuOpen) {
      document.addEventListener("mousedown", handleOutsideClick);
    }
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, [profileMenuOpen]);

  async function handleLogout() {
    setLoggingOut(true);
    setProfileMenuOpen(false);
    try {
      await adminFetch("/api/auth/logout", { method: "POST" });
    } catch {
      // Redirect to login regardless
    } finally {
      router.replace("/admin/login/");
      router.refresh();
    }
  }

  function isActive(item: (typeof NAV_ITEMS)[number]) {
    const normPath = pathname.endsWith("/") ? pathname : `${pathname}/`;
    if (item.exact) return normPath === item.href;
    if (item.href === "/admin/blogs/" && normPath.startsWith("/admin/blogs/new/")) {
      return false;
    }
    return normPath.startsWith(item.href);
  }

  const initials = getInitials(initialAdmin.name);

  const sidebarContent = (
    <div className="flex h-full flex-col bg-slate-950 text-slate-200">
      <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
        <Link href="/admin/" className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#861b41] text-white shadow-sm">
            <HeartIcon className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-semibold text-white">LoveCalculator</p>
            <p className="text-[11px] text-slate-400">CMS Admin Suite</p>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
          aria-label="Close navigation menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = isActive(item);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition ${
                active
                  ? "bg-indigo-600 text-white shadow-xs"
                  : "text-slate-300 hover:bg-slate-900 hover:text-white"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 lg:flex">
      <aside className="hidden w-64 shrink-0 lg:block lg:sticky lg:top-0 lg:h-screen">
        {sidebarContent}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-[70] flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-68 max-w-[85vw]">
            {sidebarContent}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Admin Header (Desktop & Mobile) */}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-slate-200 bg-white/95 px-4 py-2.5 backdrop-blur-xs sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 lg:hidden"
            >
              <Menu className="h-4 w-4" />
              <span className="hidden sm:inline">Menu</span>
            </button>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-slate-900 sm:text-base">
                Blog Articles Management
              </p>
              <p className="hidden truncate text-xs text-slate-500 md:block">
                Search, filter, feature, publish, edit, and organize LoveCalculator articles
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition hover:border-indigo-300 hover:bg-slate-50 hover:text-indigo-700 sm:text-sm"
            >
              <span>View Live Website</span>
              <ExternalLink className="h-3.5 w-3.5 shrink-0" />
            </a>

            {/* Admin Profile Dropdown */}
            <div ref={profileDropdownRef} className="relative">
              <button
                type="button"
                onClick={() => setProfileMenuOpen((prev) => !prev)}
                aria-expanded={profileMenuOpen}
                aria-haspopup="menu"
                className="flex items-center gap-2.5 rounded-2xl border border-slate-200 bg-white px-2.5 py-1.5 text-left shadow-2xs transition hover:border-slate-300 hover:bg-slate-50"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-xs font-bold text-white">
                  {initials}
                </span>
                <div className="hidden min-w-0 sm:block">
                  <p className="max-w-[150px] truncate text-xs font-bold leading-tight text-slate-900">
                    {initialAdmin.name}
                  </p>
                  <p className="max-w-[150px] truncate text-[11px] leading-tight text-slate-500">
                    {initialAdmin.email}
                  </p>
                </div>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${
                    profileMenuOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {profileMenuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-60 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl"
                >
                  <div className="border-b border-slate-100 px-4 py-3">
                    <p className="truncate text-sm font-bold text-slate-900">
                      {initialAdmin.name}
                    </p>
                    <p className="truncate text-xs text-slate-500">
                      {initialAdmin.email}
                    </p>
                  </div>

                  <div className="p-1.5">
                    <Link
                      href="/admin/settings/"
                      role="menuitem"
                      onClick={() => setProfileMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 hover:text-slate-900"
                    >
                      <UserCog className="h-4 w-4 text-slate-500" />
                      <span>Profile &amp; Password</span>
                    </Link>

                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleLogout}
                      disabled={loggingOut}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-semibold text-rose-600 transition hover:bg-rose-50 disabled:opacity-50"
                    >
                      <LogOut className="h-4 w-4" />
                      <span>{loggingOut ? "Signing Out..." : "Sign Out"}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
