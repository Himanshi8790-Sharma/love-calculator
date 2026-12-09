'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { HeartIcon } from '@/components/icons/HeartIcon'
import { CONTAINER_CLASS, NAV_LINKS, PRIMARY_BUTTON_CLASS } from '@/data/content'

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false)
  const pathname = usePathname()

  return (
    <header className="sticky top-0 z-20 border-b border-[#f2dfe4] bg-[#fffaf9]">
      <div className={`${CONTAINER_CLASS} flex min-h-[75px] items-center justify-between gap-4`}>
        <Link
          href="/"
          className="flex min-h-11 items-center gap-2 font-serif text-[25px] font-bold"
          onClick={() => setMenuOpen(false)}
        >
          <span className="grid size-9 place-items-center rounded-xl bg-[#861b41] text-white">
            <HeartIcon className="size-5" />
          </span>{' '}
          Love<span className="-ml-1 text-[#a02a53]">Meter</span>
        </Link>

        <nav aria-label="Main navigation" className="hidden items-center gap-7 lg:flex">
          {NAV_LINKS.map(({ label, href }) => {
            const isActive = pathname === href
            return (
              <Link
                key={href}
                href={href}
                aria-current={isActive ? 'page' : undefined}
                className={`inline-flex min-h-11 items-center text-sm font-semibold hover:text-[#861b41] ${
                  isActive ? 'text-[#861b41]' : ''
                }`}
              >
                {label}
              </Link>
            )
          })}
        </nav>

        <Link href="/calculator" className={`${PRIMARY_BUTTON_CLASS} hidden sm:inline-flex`}>
          <HeartIcon className="size-4" /> Test Your Love
        </Link>

        <button
          type="button"
          className="min-h-11 min-w-11 rounded-xl border border-[#e7bdcc] text-xl lg:hidden"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          aria-controls="mobile-nav"
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? '×' : '☰'}
        </button>
      </div>

      {menuOpen && (
        <nav
          id="mobile-nav"
          aria-label="Mobile navigation"
          className={`${CONTAINER_CLASS} grid pb-4 lg:hidden`}
        >
          {NAV_LINKS.map(({ label, href }) => {
            const isActive = pathname === href
            return (
              <Link
                key={href}
                href={href}
                aria-current={isActive ? 'page' : undefined}
                className={`flex min-h-11 items-center ${isActive ? 'font-semibold text-[#861b41]' : ''}`}
                onClick={() => setMenuOpen(false)}
              >
                {label}
              </Link>
            )
          })}
        </nav>
      )}
    </header>
  )
}
