'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Check } from 'lucide-react'
import { locales, localeMeta, stripLocale, type Locale } from '@/lib/i18n'
import { cn } from '@/lib/utils'

type SwitcherProps = {
  label: string
  /** inline: EN / FR / AR pill group. compact: round button + menu (mobile). */
  variant?: 'inline' | 'compact'
}

/** Language links that keep the current page and switch the locale prefix. */
export function LanguageSwitcher({ label, variant = 'inline' }: SwitcherProps) {
  const pathname = usePathname()
  const current = (pathname.split('/')[1] as Locale) || 'en'
  const base = stripLocale(pathname)
  const suffix = base === '/' ? '' : base

  if (variant === 'compact') {
    return <CompactSwitcher current={current} suffix={suffix} label={label} />
  }

  return (
    <nav aria-label={label}>
      <ul className="flex items-center rounded-full border border-line p-1">
        {locales.map((locale) => (
          <li key={locale}>
            <Link
              href={`/${locale}${suffix}`}
              hrefLang={locale}
              aria-current={locale === current ? 'true' : undefined}
              className={cn(
                'flex h-11 min-w-[2.75rem] items-center justify-center rounded-full px-2 font-mono text-micro uppercase transition-colors duration-200',
                locale === current ? 'bg-fg/10 text-fg' : 'text-fg-muted hover:text-fg'
              )}
            >
              {localeMeta[locale].label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}

/**
 * Mobile control: a 44px circle showing the active language. Tapping opens a
 * small menu; Escape or an outside click closes it and returns focus.
 */
function CompactSwitcher({ current, suffix, label }: { current: Locale; suffix: string; label: string }) {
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
        className="flex h-11 w-11 items-center justify-center rounded-full border border-line font-mono text-micro text-fg transition-colors duration-200 hover:border-accent/60"
      >
        {localeMeta[current].label}
      </button>

      {open && (
        <div
          role="menu"
          aria-label={label}
          className="glass absolute end-0 top-full z-[60] mt-2 min-w-[8.5rem] overflow-hidden rounded-2xl border border-line p-1"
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
                'flex min-h-[44px] items-center justify-between gap-3 rounded-xl px-4 font-mono text-small uppercase transition-colors duration-150',
                locale === current ? 'bg-fg/10 text-fg' : 'text-fg-muted hover:bg-fg/5 hover:text-fg'
              )}
            >
              <span>{localeMeta[locale].label}</span>
              {locale === current && <Check size={14} className="text-accent" aria-hidden />}
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
