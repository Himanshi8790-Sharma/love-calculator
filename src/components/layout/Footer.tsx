import Link from "next/link";
import { HeartIcon } from "@/components/icons/HeartIcon";
import { CONTAINER_CLASS } from "@/data/content";

const FOOTER_SECTIONS = [
  {
    title: "Calculators",
    links: [
      { label: "Love Calculator", href: "/" },
      {
        label: "Zodiac Compatibility Calculator",
        href: "/zodiac-compatibility/",
      },
      { label: "FLAMES Calculator", href: "/flames-calculator/" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Blogs", href: "/blog/" },
      { label: "FAQ's", href: "/faq/" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "How it works", href: "/how-it-works/" },
      { label: "About us", href: "/about-us/" },
      { label: "Contact us", href: "/contact-us/" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy Policy", href: "/privacy-policy/" },
      { label: "Terms of Service", href: "/terms-and-conditions/" },
      { label: "Disclaimer", href: "/disclaimer/" },
    ],
  },
] as const;

export function Footer() {
  return (
    <footer className="bg-brand-deep text-white">
      <div className={`${CONTAINER_CLASS} py-12 sm:py-16`}>
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.7fr_1fr_1fr_1fr_1fr]">
          {/* Brand */}
          <div className="min-w-0">
            <Link
              href="/"
              className="inline-flex min-h-11 items-center gap-2.5 text-2xl font-bold tracking-tight text-white sm:text-3xl"
            >
              <span className="grid size-9 place-items-center rounded-xl bg-white text-brand-deep">
                <HeartIcon className="size-5" />
              </span>
              <span>
                Love<span className="text-surface-check">Match</span>
              </span>
            </Link>

            <p className="mt-3 max-w-xs text-sm leading-6 text-white/80 sm:text-base">
              A free love calculator by name. Check your love percentage in
              seconds, just for fun.
            </p>
          </div>

          {/* Footer Sections */}
          {FOOTER_SECTIONS.map((section) => (
            <div key={section.title} className="min-w-0">
              <h3 className="mb-2 text-base font-bold text-white">
                {section.title}
              </h3>

              <ul className="space-y-0.5">
                {section.links.map(({ label, href }) => (
                  <li key={href}>
                    <Link
                      className="flex min-h-11 items-center text-sm text-white/80 transition hover:text-white sm:text-base"
                      href={href}
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Copyright */}
        <div className="mt-10 flex flex-col gap-2 border-t border-white/15 pt-6 text-sm text-white/75 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © <span suppressHydrationWarning>{new Date().getFullYear()}</span>{" "}
            LoveMatch. All rights reserved.
          </p>
          {/* <p className="text-white/70">For entertainment purposes only.</p> */}
        </div>
      </div>
    </footer>
  );
}
