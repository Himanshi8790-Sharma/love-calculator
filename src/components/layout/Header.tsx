'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { HeartIcon } from '@/components/icons/HeartIcon'
import {
  CONTAINER_CLASS,
  NAV_LINKS,
  PRIMARY_BUTTON_BASE_CLASS,
  PRIMARY_BUTTON_CLASS,
} from '@/data/content'

function normalizeRoute(path: string) {
  return path.length > 1 ? path.replace(/\/$/, '') : path
}

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [calculatorOpen, setCalculatorOpen] = useState(false)
  const pathname = normalizeRoute(usePathname())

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
            Love<span className="text-brand-logo">Match</span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav aria-label="Main navigation" className="hidden items-center gap-5 lg:flex xl:gap-7">
          {NAV_LINKS.map((item) => {
            const hasChildren = 'children' in item
            const normalizedHref = normalizeRoute(item.href)
            const isActive =
              pathname === normalizedHref ||
              (hasChildren &&
                item.children.some((child) => pathname === normalizeRoute(child.href)))

            if (hasChildren) {
              return (
                <div key={item.href} className="relative">
                  <button
                    type="button"
                    onClick={() => setCalculatorOpen((prev) => !prev)}
                    aria-expanded={calculatorOpen}
                    className={`inline-flex min-h-11 items-center gap-1 whitespace-nowrap text-sm font-semibold transition hover:text-brand ${
                      isActive ? 'text-brand' : 'text-ink'
                    }`}
                  >
                    {item.label}
                    <ChevronDown
                      className={`size-4 transition-transform duration-200 ${
                        calculatorOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {calculatorOpen && (
                    <div className="absolute left-0 top-full z-30 mt-1 w-64 rounded-xl border border-border-header bg-surface-page p-2 shadow-lg">
                      {item.children.map((child) => (
                        <Link
                          key={child.href}
                          href={child.href}
                          className={`flex min-h-11 items-center rounded-lg px-3 text-sm font-medium transition hover:bg-surface-soft hover:text-brand ${
                            pathname === normalizeRoute(child.href)
                              ? 'bg-surface-soft text-brand'
                              : 'text-ink'
                          }`}
                          onClick={() => setCalculatorOpen(false)}
                        >
                          {child.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              )
            }

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={pathname === normalizedHref ? 'page' : undefined}
                className={`inline-flex min-h-11 items-center whitespace-nowrap text-sm font-semibold transition hover:text-brand ${
                  pathname === normalizedHref ? 'text-brand' : 'text-ink'
                }`}
              >
                {item.label}
              </Link>
            )
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-3">
          <Link
            href="/calculator"
            className={`hidden whitespace-nowrap sm:inline-flex ${PRIMARY_BUTTON_BASE_CLASS}`}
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

      {/* Mobile Navigation */}
      {menuOpen && (
        <nav
          id="mobile-nav"
          aria-label="Mobile navigation"
          className={`${CONTAINER_CLASS} grid gap-1 border-t border-border-header py-3 lg:hidden`}
        >
          {NAV_LINKS.map((item) => {
            const hasChildren = 'children' in item
            const normalizedHref = normalizeRoute(item.href)
            const isActive =
              pathname === normalizedHref ||
              (hasChildren &&
                item.children.some((child) => pathname === normalizeRoute(child.href)))

            if (hasChildren) {
              return (
                <div key={item.href}>
                  <button
                    type="button"
                    onClick={() => setCalculatorOpen((prev) => !prev)}
                    aria-expanded={calculatorOpen}
                    className={`flex min-h-11 w-full items-center justify-between rounded-lg px-2 text-sm font-medium transition hover:bg-surface-soft ${
                      isActive ? 'font-semibold text-brand' : 'text-ink'
                    }`}
                  >
                    {item.label}
                    <ChevronDown
                      className={`size-4 transition-transform duration-200 ${
                        calculatorOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {calculatorOpen && (
                    <div className="ml-3 grid gap-1 border-l-2 border-border-header py-1 pl-3">
                      {item.children.map((child) => (
                        <Link
                          key={child.href}
                          href={child.href}
                          className={`flex min-h-10 items-center rounded-lg px-3 text-sm transition hover:bg-surface-soft hover:text-brand ${
                            pathname === normalizeRoute(child.href)
                              ? 'font-semibold text-brand'
                              : 'text-ink'
                          }`}
                          onClick={() => {
                            setMenuOpen(false)
                            setCalculatorOpen(false)
                          }}
                        >
                          {child.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              )
            }

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={pathname === normalizedHref ? 'page' : undefined}
                className={`flex min-h-11 items-center rounded-lg px-2 text-sm font-medium transition hover:bg-surface-soft ${
                  pathname === normalizedHref
                    ? 'font-semibold text-brand'
                    : 'text-ink'
                }`}
                onClick={() => setMenuOpen(false)}
              >
                {item.label}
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