'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { HeartIcon } from '@/components/icons/HeartIcon'
import {
  CONTAINER_CLASS,
  NAV_LINKS,
  PRIMARY_BUTTON_BASE_CLASS,
  PRIMARY_BUTTON_CLASS,
} from '@/data/content'

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false)
  const pathname = usePathname()

  return (
    <header className="sticky top-0 z-20 border-b border-border-header bg-surface-page/95 backdrop-blur-sm">
      <div className={`${CONTAINER_CLASS} flex min-h-[75px] items-center justify-between gap-3 sm:gap-4`}>
        <Link
          href="/"
          className="flex min-h-11 min-w-0 shrink-0 items-center gap-2 text-xl font-bold tracking-tight text-ink sm:text-[24px]"
          onClick={() => setMenuOpen(false)}
        >
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-brand text-white">
            <HeartIcon className="size-5" />
          </span>
          <span className="truncate">
            Love<span className="text-brand-logo">Meter</span>
          </span>
        </Link>

        <nav aria-label="Main navigation" className="hidden items-center gap-7 lg:flex">
          {NAV_LINKS.map(({ label, href }) => {
            const isActive = pathname === href
            return (
              <Link
                key={href}
                href={href}
                aria-current={isActive ? 'page' : undefined}
                className={`inline-flex min-h-11 items-center text-sm font-semibold transition hover:text-brand ${
                  isActive ? 'text-brand' : 'text-ink'
                }`}
              >
                {label}
              </Link>
            )
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-3">
          <Link
            href="/calculator"
            className={`hidden sm:inline-flex whitespace-nowrap ${PRIMARY_BUTTON_BASE_CLASS}`}
          >
            <HeartIcon className="size-4 shrink-0" /> Test Your Love
          </Link>

          <button
            type="button"
            className="grid min-h-11 min-w-11 shrink-0 place-items-center rounded-xl border border-border-menu text-xl text-ink lg:hidden"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? '×' : '☰'}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          id="mobile-nav"
          aria-label="Mobile navigation"
          className={`${CONTAINER_CLASS} grid gap-1 border-t border-border-header py-3 lg:hidden`}
        >
          {NAV_LINKS.map(({ label, href }) => {
            const isActive = pathname === href
            return (
              <Link
                key={href}
                href={href}
                aria-current={isActive ? 'page' : undefined}
                className={`flex min-h-11 items-center rounded-lg px-2 text-sm font-medium transition hover:bg-surface-soft ${
                  isActive ? 'font-semibold text-brand' : 'text-ink'
                }`}
                onClick={() => setMenuOpen(false)}
              >
                {label}
              </Link>
            )
          })}
          <Link
            href="/calculator"
            className={`${PRIMARY_BUTTON_CLASS} mt-2 w-full sm:hidden`}
            onClick={() => setMenuOpen(false)}
          >
            <HeartIcon className="size-4 shrink-0" /> Test Your Love
          </Link>
        </nav>
      )}
    </header>
  )
}
