import { ArrowRight, Sparkles, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { CONTAINER_CLASS } from "@/data/content";

export type SupportTopicPill = {
  code: string;
  label: string;
  href: string;
};

export type SupportQuickLink = {
  title: string;
  subtitle: string;
  href: string;
  Icon: LucideIcon;
};

type SupportHeroLayoutProps = {
  badgeLabel: string;
  BadgeIcon: LucideIcon;
  headingLine1: string;
  headingAccent: string;
  description: string;
  topicsHeading: string;
  topics: readonly SupportTopicPill[];
  cardTitle: string;
  cardSubtitle: string;
  CardHeaderIcon: LucideIcon;
  quickLinks: readonly SupportQuickLink[];
  footerNote: string;
};

/** Shared Help-Center style hero section themed to LoveCalculator's rose-cream palette. */
export function SupportHeroLayout({
  badgeLabel,
  BadgeIcon,
  headingLine1,
  headingAccent,
  description,
  topicsHeading,
  topics,
  cardTitle,
  cardSubtitle,
  CardHeaderIcon,
  quickLinks,
  footerNote,
}: SupportHeroLayoutProps) {
  return (
    <section className="overflow-hidden border-b border-border-hero bg-[radial-gradient(ellipse_at_85%_20%,#f9dce7,transparent_58%),linear-gradient(125deg,#fff8f7,#fff0f4)] py-12 sm:py-16 lg:py-20">
      <div
        className={`${CONTAINER_CLASS} grid gap-10 lg:grid-cols-[minmax(0,1.06fr)_minmax(0,0.94fr)] lg:items-center lg:gap-12`}
      >
        <div className="min-w-0">
          <span className="inline-flex max-w-full items-center gap-2 rounded-full border border-border-badge bg-white/85 px-4 py-1.5 text-xs font-bold tracking-[0.06em] text-brand uppercase shadow-sm">
            <BadgeIcon className="size-3.5 shrink-0" aria-hidden="true" />
            <span>{badgeLabel}</span>
          </span>

          <h1 className="mt-5 text-3xl font-extrabold leading-[1.12] tracking-[-0.03em] text-ink sm:text-5xl">
            <span className="block">{headingLine1}</span>
            <span className="mt-1 block font-semibold italic text-brand-accent">
              {headingAccent}
            </span>
          </h1>

          <p className="mt-4 max-w-[54ch] text-base leading-relaxed text-ink-muted sm:text-[1.0625rem]">
            {description}
          </p>

          <p className="mt-7 text-xs font-bold tracking-[0.08em] text-ink-muted uppercase">
            {topicsHeading}
          </p>

          <div className="mt-3 flex flex-wrap gap-2.5">
            {topics.map(({ code, label, href }) => (
              <Link
                key={code}
                href={href}
                className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-border-soft bg-surface-card px-3.5 py-2 text-xs font-semibold text-ink shadow-sm transition hover:border-brand/40 hover:bg-surface-tint sm:text-sm"
              >
                <span className="rounded-md bg-surface-pill px-1.5 py-0.5 text-[11px] font-bold text-brand">
                  {code}
                </span>
                <span>{label}</span>
              </Link>
            ))}
          </div>
        </div>

        <div className="relative min-w-0 pt-3 sm:pr-3">
          <span
            aria-hidden="true"
            className="absolute right-0 top-0 z-10 grid size-11 place-items-center rounded-2xl border border-border-soft bg-surface-card text-brand shadow-card"
          >
            <BadgeIcon className="size-5" />
          </span>

          <div className="rounded-[26px] border border-white bg-surface-card p-5 shadow-calculator sm:rounded-[30px] sm:p-7">
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3.5">
                <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-surface-pill text-brand">
                  <CardHeaderIcon className="size-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h2 className="truncate text-lg font-bold text-ink">
                    {cardTitle}
                  </h2>
                  <p className="truncate text-xs text-ink-muted sm:text-sm">
                    {cardSubtitle}
                  </p>
                </div>
              </div>
              <Sparkles
                className="size-5 shrink-0 text-brand-accent"
                aria-hidden="true"
              />
            </div>

            <div className="mt-5 space-y-3">
              {quickLinks.map(({ title, subtitle, href, Icon }) => (
                <Link
                  key={title}
                  href={href}
                  className="group flex items-center justify-between gap-3 rounded-2xl border border-border-soft bg-surface-page px-4 py-3.5 transition hover:border-brand/35 hover:bg-surface-tint"
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white text-brand ring-1 ring-border-soft">
                      <Icon className="size-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-ink sm:text-[0.9375rem]">
                        {title}
                      </p>
                      <p className="truncate text-xs text-ink-muted">
                        {subtitle}
                      </p>
                    </div>
                  </div>
                  <ArrowRight
                    className="size-4 shrink-0 text-ink-muted transition group-hover:translate-x-0.5 group-hover:text-brand"
                    aria-hidden="true"
                  />
                </Link>
              ))}
            </div>

            <div className="mt-5 flex items-center gap-2 rounded-2xl border border-border-soft bg-surface-tint px-4 py-3 text-xs font-medium text-brand sm:text-sm">
              <Sparkles className="size-4 shrink-0" aria-hidden="true" />
              <span>{footerNote}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
