'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, Menu, X } from 'lucide-react'
import { Logo } from './Logo'
import { LanguageSwitcher } from './LanguageSwitcher'
import { frNuclearContent } from '@/content/fr-nuclear'
import { localizedPath, type Locale } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import type { Content } from '@/lib/content'

/**
 * Navbar: transparent over a dark hero, solid white with a hairline after
 * scroll. Wordmark left, links, EN / FR, one filled navy button.
 * Mobile: full-screen sheet with large type, Escape to close.
 */
export function Navbar({ content, lang }: { content: Pick<Content, 'nav'>; lang: Locale }) {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const reduceMotion = useReducedMotion()
  const pathname = usePathname()
  const closeRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLButtonElement>(null)
  const dialogRef = useRef<HTMLDivElement>(null)

  /* Derive the home hero state from the route so SSR and hydration agree. */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setOpen(false)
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

  const transparent = pathname === localizedPath(lang, '/') && !scrolled
  /* Home ("/") is served by the logo — keep the bar to content links. */
  const baseLinks = content.nav.links.filter((l) => l.href !== '/')
  const links = (() => {
    if (lang !== 'fr') return baseLinks
    const contactIdx = baseLinks.findIndex((l) => l.href === '/contact')
    if (contactIdx === -1) return [...baseLinks, frNuclearContent.navNewsLink]
    return [
      ...baseLinks.slice(0, contactIdx),
      frNuclearContent.navNewsLink,
      ...baseLinks.slice(contactIdx),
    ]
  })()

  const linkCls = cn(
    'link-slide flex min-h-[44px] items-center whitespace-nowrap text-[15px] font-medium transition-colors duration-150',
    transparent ? 'text-white/85 hover:text-white' : 'text-ink hover:text-navy'
  )

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-50 transition-colors duration-200',
        transparent ? 'bg-transparent' : 'border-b hairline bg-paper'
      )}
    >
      <nav
        className="mx-auto flex h-16 max-w-shell items-center justify-between gap-2 px-6 min-[1240px]:gap-8"
        aria-label={content.nav.mainLabel}
      >
        <Link href={localizedPath(lang, '/')} aria-label={content.nav.homeLabel} className="shrink-0 whitespace-nowrap">
          <Logo dark={!transparent} />
        </Link>

        <ul className="hidden shrink-0 items-center gap-8 min-[1240px]:flex">
          {links.map((link) => (
            <li key={link.href}>
              <Link href={localizedPath(lang, link.href)} className={linkCls}>
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="hidden shrink-0 items-center gap-6 min-[1240px]:flex">
          <div className={cn('ms-6 border-s ps-6', transparent ? 'border-white/30' : 'border-navy/15')}>
            <LanguageSwitcher dark={transparent} label={content.nav.languageLabel} />
          </div>
          <Link
            href={localizedPath(lang, '/contact')}
            className={cn(
              'inline-flex h-12 shrink-0 items-center gap-2 whitespace-nowrap rounded-sm px-6 text-copy font-medium transition-colors duration-150',
              'bg-navy text-white hover:bg-royal'
            )}
          >
            {content.nav.cta}
            <ArrowRight size={16} className="rtl:-scale-x-100" />
          </Link>
        </div>

        <div className="flex shrink-0 items-center gap-1 min-[1240px]:hidden">
          <LanguageSwitcher dark={transparent} label={content.nav.languageLabel} variant="compact" />
          <button
            ref={menuRef}
            type="button"
            onClick={() => setOpen(true)}
            aria-label={content.nav.menuLabel}
            aria-expanded={open}
            className={cn('flex h-11 w-11 shrink-0 items-center justify-center', transparent ? 'text-white' : 'text-navy')}
          >
            <Menu size={24} />
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.2 }}
            ref={dialogRef}
            className="fixed inset-0 z-50 flex flex-col bg-navy min-[1240px]:hidden"
            role="dialog"
            aria-modal="true"
            aria-label={content.nav.mobileLabel}
          >
            <div className="flex h-16 items-center justify-between px-6">
              <Logo />
              <button
                ref={closeRef}
                type="button"
                onClick={() => {
                  setOpen(false)
                  menuRef.current?.focus()
                }}
                aria-label={content.nav.closeLabel}
                className="flex h-11 w-11 items-center justify-center text-white"
              >
                <X size={26} />
              </button>
            </div>
            <nav className="flex flex-1 flex-col justify-center px-8" aria-label={content.nav.mobileLabel}>
              <ul>
                {links.map((link, i) => (
                  <motion.li
                    key={link.href}
                    initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: reduceMotion ? 0 : 0.04 * i, duration: reduceMotion ? 0 : 0.3 }}
                    className="border-b border-white/15"
                  >
                    <Link
                      href={localizedPath(lang, link.href)}
                      className="flex min-h-[56px] items-center text-h3 font-medium tracking-tight text-white transition-colors hover:text-white/70"
                    >
                      {link.label}
                    </Link>
                  </motion.li>
                ))}
              </ul>
              <div className="mt-10 flex items-center justify-between">
                <LanguageSwitcher dark label={content.nav.languageLabel} />
                <Link
                  href={localizedPath(lang, '/contact')}
                  className="inline-flex h-12 items-center gap-2 rounded-sm bg-white px-6 font-medium text-navy"
                >
                  {content.nav.cta}
                  <ArrowRight size={16} className="rtl:-scale-x-100" />
                </Link>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
