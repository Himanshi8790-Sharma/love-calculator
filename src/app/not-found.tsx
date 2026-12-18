import { ArrowLeft, Calculator, HeartCrack, Home } from "lucide-react";
import Link from "next/link";
import { CONTAINER_CLASS, PRIMARY_BUTTON_CLASS } from "@/data/content";

export default function NotFoundPage() {
  return (
    <section className="overflow-hidden border-b border-border-hero bg-[radial-gradient(ellipse_at_85%_20%,#f9dce7,transparent_58%),linear-gradient(125deg,#fff8f7,#fff0f4)]">
      <div className={`${CONTAINER_CLASS} py-16 sm:py-24`}>
        <div className="mx-auto max-w-2xl min-w-0 rounded-[24px] border border-white bg-surface-card p-6 text-center shadow-calculator sm:rounded-[30px] sm:p-12">
          <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-surface-pill text-brand-icon">
            <HeartCrack className="size-8" aria-hidden="true" />
          </span>

          <p className="mt-5 inline-flex items-center rounded-full border border-border-badge bg-surface-tint px-4 py-1 text-xs font-bold tracking-wider text-brand uppercase">
            Error 404 • Page Not Found
          </p>

          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-ink sm:text-5xl">
            Oops! This Page Lost Its{' '}
            <em className="font-semibold italic text-brand-accent">Spark</em>
          </h1>

          <p className="mx-auto mt-4 max-w-md text-sm leading-6 text-ink-muted sm:text-base">
            The page you are looking for might have been moved, renamed, or does not exist.
            Return to the homepage or try one of our free love compatibility tools below.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/"
              className={`${PRIMARY_BUTTON_CLASS} w-full px-6 py-3.5 text-center text-sm sm:w-auto sm:text-base`}
            >
              <Home className="size-4 shrink-0" aria-hidden="true" />
              <span>Back to Homepage</span>
            </Link>

            <Link
              href="/calculator/"
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-border-soft bg-surface-input px-6 py-3.5 text-sm font-semibold text-ink transition hover:border-brand hover:text-brand sm:w-auto sm:text-base"
            >
              <Calculator className="size-4 shrink-0 text-brand" aria-hidden="true" />
              <span>Open Love Calculator</span>
            </Link>
          </div>

          <div className="mt-8 border-t border-border-soft pt-6">
            <Link
              href="/blog/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted transition hover:text-brand sm:text-sm"
            >
              <ArrowLeft className="size-3.5" aria-hidden="true" />
              <span>Or explore our Love &amp; Compatibility Blog</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
