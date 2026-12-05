'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Check } from 'lucide-react'
import { locales, localeMeta, stripLocale, type Locale } from '@/lib/i18n'
import { cn } from '@/lib/utils'

type SwitcherProps = {
  dark?: boolean
  label: string
  /** inline: EN / FR / AR text links. compact: circular button + menu (mobile). */
  variant?: 'inline' | 'compact'
}

/** Language links that keep the current page and switch the locale prefix. */
export function LanguageSwitcher({ dark = false, label, variant = 'inline' }: SwitcherProps) {
  const pathname = usePathname()
  const current = (pathname.split('/')[1] as Locale) || 'en'
  const base = stripLocale(pathname)
  const suffix = base === '/' ? '' : base

  if (variant === 'compact') {
    return <CompactSwitcher current={current} suffix={suffix} dark={dark} label={label} />
  }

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
            {localeMeta[locale].label}
          </Link>
        </span>
      ))}
    </nav>
  )
}

/**
 * Mobile control: a 44px circle showing the active language. Tapping opens a
 * small menu; Escape or an outside click closes it and returns focus.
 */
function CompactSwitcher({
  current,
  suffix,
  dark,
  label,
}: {
  current: Locale
  suffix: string
  dark: boolean
  label: string
}) {
  const [open, setOpen] = useState(false)
  const wrapRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const pathname = usePathname()

  useEffect(() => {
    setOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!open) return
    const onPointer = (event: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target as Node)) setOpen(false)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setOpen(false)
      buttonRef.current?.focus()
    }
    document.addEventListener('mousedown', onPointer)
    window.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onPointer)
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div ref={wrapRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`${label}: ${localeMeta[current].label}`}
        className={cn(
          'flex h-11 w-11 items-center justify-center rounded-full border font-mono text-[11px] font-medium tracking-[0.08em] transition-colors duration-150',
          dark
            ? 'border-white/35 text-white hover:bg-white/10'
            : 'border-navy/20 text-navy hover:border-navy/45'
        )}
      >
        {localeMeta[current].label}
      </button>

      {open && (
        <div
          role="menu"
          aria-label={label}
          className="absolute end-0 top-full z-[60] mt-2 min-w-[8.5rem] overflow-hidden rounded-sm border hairline bg-paper"
        >
          {locales.map((locale) => (
            <Link
              key={locale}
              role="menuitem"
              href={`/${locale}${suffix}`}
              hrefLang={locale}
              aria-current={locale === current ? 'true' : undefined}
              onClick={() => setOpen(false)}
              className={cn(
                'flex min-h-[44px] items-center justify-between gap-3 px-4 font-mono text-small uppercase transition-colors duration-150',
                locale === current
                  ? 'bg-mist text-navy'
                  : 'text-secondary hover:bg-mist hover:text-navy'
              )}
            >
              <span>{localeMeta[locale].label}</span>
              {locale === current && <Check size={14} className="text-royal" aria-hidden />}
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
