import Link from 'next/link'
import { CONTAINER_CLASS, FOOTER_INFO_ITEMS, NAV_LINKS } from '@/data/content'

export function Footer() {
  return (
    <footer className={`${CONTAINER_CLASS} py-12`}>
      <div className="grid gap-8 sm:grid-cols-3">
        <div>
          <h2 className="font-serif text-3xl">LoveMeter</h2>
          <p className="mt-2 text-[#674354]">A playful Love Calculator by Name.</p>
          <Link className="inline-flex min-h-11 items-center underline" href="/about">
            About us
          </Link>
        </div>

        <div>
          <h3 className="font-bold">Quick Links</h3>
          {NAV_LINKS.map(({ label, href }) => (
            <Link className="flex min-h-11 items-center" key={href} href={href}>
              {label}
            </Link>
          ))}
        </div>

        <div>
          <h3 className="font-bold">Information</h3>
          {FOOTER_INFO_ITEMS.map((item) => (
            <details key={item.label}>
              <summary className="min-h-11 cursor-pointer py-3">{item.label}</summary>
              <p className="break-words pb-3 text-sm text-[#674354]">
                {'email' in item ? (
                  <a
                    className="inline-flex min-h-11 items-center underline [overflow-wrap:anywhere]"
                    href={`mailto:${item.email}`}
                  >
                    {item.email}
                  </a>
                ) : (
                  item.text
                )}
              </p>
            </details>
          ))}
        </div>
      </div>

      <p className="mt-8 border-t border-[#eed8e0] pt-5 text-sm text-[#674354]">
        © <span suppressHydrationWarning>{new Date().getFullYear()}</span> LoveMeter. Made for the
        curious.
      </p>
    </footer>
  )
}
