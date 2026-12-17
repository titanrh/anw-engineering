'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, Menu, X } from 'lucide-react'
import { Logo } from './Logo'
import { LanguageSwitcher } from './LanguageSwitcher'
import { localizedPath, type Locale } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import type { Content } from '@/lib/content'

/**
 * Header. Transparent over every (dark) hero; after scrolling it condenses
 * into a floating glass bar, hides while you read downward and returns as
 * soon as you scroll up or tab into it. A light pill slides between links to
 * mark the current section. Mobile: full-screen sheet with a focus trap.
 */
export function Navbar({ content, lang }: { content: Pick<Content, 'nav'>; lang: Locale }) {
  const [scrolled, setScrolled] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [open, setOpen] = useState(false)
  const reduceMotion = useReducedMotion()
  const pathname = usePathname()
  const closeRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLButtonElement>(null)
  const dialogRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let lastY = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      setScrolled(y > 40)
      const delta = y - lastY
      if (Math.abs(delta) > 6) {
        setHidden(delta > 0 && y > 480)
        lastY = y
      }
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setOpen(false)
    setHidden(false)
  }, [pathname])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    if (open) closeRef.current?.focus()
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        menuRef.current?.focus()
        return
      }
      if (e.key !== 'Tab') return
      const items = dialogRef.current?.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
      if (!items?.length) return
      const first = items[0]
      const last = items[items.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  /* Home ("/") is served by the logo — keep the bar to content links. */
  const links = content.nav.links.filter((l) => l.href !== '/')
  const isActive = (href: string) => {
    const full = localizedPath(lang, href)
    return pathname === full || pathname.startsWith(`${full}/`)
  }

  /* The menu grows from the menu button, which sits at the end edge. */
  const origin = lang === 'ar' ? '3rem 2.5rem' : 'calc(100% - 3rem) 2.5rem'

  return (
    <>
    <header
      onFocusCapture={() => setHidden(false)}
      className={cn(
        'fixed inset-x-0 top-0 z-50 px-3 pt-3 transition-transform duration-500 ease-out',
        hidden && !open ? '-translate-y-[130%]' : 'translate-y-0'
      )}
    >
      <nav
        aria-label={content.nav.mainLabel}
        className={cn(
          'mx-auto flex h-16 items-center justify-between gap-3 rounded-full border transition-[max-width,background-color,border-color,box-shadow,padding] duration-500 ease-out',
          scrolled
            ? 'glass max-w-[1240px] border-white/10 pe-2 ps-4 shadow-[0_24px_60px_-32px_rgba(79,139,255,0.55)]'
            : 'max-w-shell border-transparent px-3'
        )}
      >
        <Link
          href={localizedPath(lang, '/')}
          aria-label={content.nav.homeLabel}
          className="group shrink-0 whitespace-nowrap rounded-full"
        >
          <Logo />
        </Link>

        <ul className="hidden shrink-0 items-center gap-1 min-[1280px]:flex">
          {links.map((link) => {
            const active = isActive(link.href)
            return (
              <li key={link.href} className="relative">
                <Link
                  href={localizedPath(lang, link.href)}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'relative isolate flex h-10 items-center whitespace-nowrap rounded-full px-3.5 text-[0.9375rem] font-medium transition-colors duration-200',
                    active ? 'text-fg' : 'text-fg-muted hover:text-fg'
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="nav-active"
                      aria-hidden
                      className="absolute inset-0 -z-10 rounded-full bg-white/[0.09] ring-1 ring-inset ring-white/10"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    />
                  )}
                  {link.label}
                </Link>
              </li>
            )
          })}
        </ul>

        <div className="hidden shrink-0 items-center gap-3 min-[1280px]:flex">
          <LanguageSwitcher label={content.nav.languageLabel} />
          <Link href={localizedPath(lang, '/contact')} className="btn btn-primary btn-sm" data-magnetic="">
            <span>{content.nav.cta}</span>
            <span className="btn-arrow" aria-hidden>
              <ArrowRight size={14} strokeWidth={2.25} />
            </span>
          </Link>
        </div>

        <div className="flex shrink-0 items-center gap-2 min-[1280px]:hidden">
          <LanguageSwitcher label={content.nav.languageLabel} variant="compact" />
          <button
            ref={menuRef}
            type="button"
            onClick={() => setOpen(true)}
            aria-label={content.nav.menuLabel}
            aria-expanded={open}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-fg text-void transition-transform duration-300 hover:scale-105"
          >
            <Menu size={20} />
          </button>
        </div>
      </nav>
    </header>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={reduceMotion ? false : { clipPath: `circle(0% at ${origin})` }}
            animate={{ clipPath: `circle(150% at ${origin})` }}
            exit={{ clipPath: `circle(0% at ${origin})` }}
            transition={{ duration: reduceMotion ? 0 : 0.6, ease: [0.22, 1, 0.36, 1] }}
            ref={dialogRef}
            className="tone-dark fixed inset-0 z-[55] flex flex-col overflow-y-auto min-[1280px]:hidden"
            role="dialog"
            aria-modal="true"
            aria-label={content.nav.mobileLabel}
          >
            <div aria-hidden className="grid-bp grid-bp-fade pointer-events-none absolute inset-0" />
            <div aria-hidden className="glow-pool pointer-events-none -bottom-40 -start-40 h-[30rem] w-[30rem]" />
            <div className="relative flex h-[5.5rem] items-center justify-between px-6">
              <Logo />
              <button
                ref={closeRef}
                type="button"
                onClick={() => {
                  setOpen(false)
                  menuRef.current?.focus()
                }}
                aria-label={content.nav.closeLabel}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-line text-fg"
              >
                <X size={22} />
              </button>
            </div>
            <nav className="relative flex flex-1 flex-col justify-center px-6 pb-10" aria-label={content.nav.mobileLabel}>
              <ul>
                {links.map((link, i) => (
                  <motion.li
                    key={link.href}
                    initial={reduceMotion ? false : { opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: reduceMotion ? 0 : 0.12 + 0.05 * i, duration: reduceMotion ? 0 : 0.5, ease: [0.22, 1, 0.36, 1] }}
                    className="border-b border-line"
                  >
                    <Link
                      href={localizedPath(lang, link.href)}
                      aria-current={isActive(link.href) ? 'page' : undefined}
                      className={cn(
                        'flex min-h-[60px] items-center font-display wide text-[clamp(1.5rem,6.5vw,2.25rem)] font-semibold tracking-[-0.02em] transition-colors',
                        isActive(link.href) ? 'text-accent' : 'text-fg hover:text-accent'
                      )}
                    >
                      {link.label}
                    </Link>
                  </motion.li>
                ))}
              </ul>
              <div className="mt-10 flex flex-wrap items-center justify-between gap-6">
                <LanguageSwitcher label={content.nav.languageLabel} />
                <Link href={localizedPath(lang, '/contact')} className="btn btn-primary">
                  <span>{content.nav.cta}</span>
                  <span className="btn-arrow" aria-hidden>
                    <ArrowRight size={15} strokeWidth={2.25} />
                  </span>
                </Link>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
