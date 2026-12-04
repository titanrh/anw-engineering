'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { locales, stripLocale, type Locale } from '@/lib/i18n'
import { cn } from '@/lib/utils'

/** EN / FR as plain text — keeps the current page, switches locale. */
export function LanguageSwitcher({ dark = false, label }: { dark?: boolean; label: string }) {
  const pathname = usePathname()
  const current = (pathname.split('/')[1] as Locale) || 'en'
  const base = stripLocale(pathname)
  const suffix = base === '/' ? '' : base

  return (
    <nav className="flex items-center gap-2 font-mono text-small uppercase" aria-label={label}>
      {locales.map((locale, i) => (
        <span key={locale} className="flex items-center gap-2">
          {i > 0 && (
            <span className={dark ? 'text-white/40' : 'text-navy/30'} aria-hidden>
              /
            </span>
          )}
          <Link
            href={`/${locale}${suffix}`}
            hrefLang={locale}
            aria-current={locale === current ? 'true' : undefined}
            className={cn(
              'flex min-h-[44px] items-center transition-colors duration-150',
              locale === current
                ? dark
                  ? 'text-white'
                  : 'text-navy'
                : dark
                  ? 'text-white/60 hover:text-white'
                  : 'text-secondary hover:text-navy'
            )}
          >
            {locale.toUpperCase()}
          </Link>
        </span>
      ))}
    </nav>
  )
}
