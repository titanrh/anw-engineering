import Link from 'next/link'
import { ArrowRight, Download } from 'lucide-react'
import { Logo } from './Logo'
import { LanguageSwitcher } from './LanguageSwitcher'
import { frNuclearContent } from '@/content/fr-nuclear'
import { localizedPath, type Locale } from '@/lib/i18n'
import { isConfiguredEmail, isSecureExternalUrl, siteConfig, toTelHref } from '@/lib/site'
import type { Content } from '@/lib/content'

/**
 * Navy footer: large closing statement + CTA, then four quiet columns.
 * This statement is the closing CTA on every page (no separate CTA band).
 */
type FooterContent = {
  nav: Content['nav']
  footer: Content['footer']
  home: { ctaBand: Content['home']['ctaBand'] }
  legal: {
    privacy: { hero: { title: string } }
    legalNotice: { hero: { title: string } }
    cookies: { hero: { title: string } }
  }
}

export function Footer({ content, lang }: { content: FooterContent; lang: Locale }) {
  const f = content.footer
  const statement = content.home.ctaBand
  const year = new Date().getFullYear()
  const navLinks = (() => {
    if (lang !== 'fr') return content.nav.links
    const contactIdx = content.nav.links.findIndex((l) => l.href === '/contact')
    if (contactIdx === -1) return [...content.nav.links, frNuclearContent.navNewsLink]
    return [
      ...content.nav.links.slice(0, contactIdx),
      frNuclearContent.navNewsLink,
      ...content.nav.links.slice(contactIdx),
    ]
  })()

  const headingCls = 'font-mono text-small uppercase text-white/70'
  const linkCls = 'inline-flex min-h-[44px] items-center text-copy text-white/75 transition-colors duration-150 hover:text-white'

  return (
    <footer className="bg-navy text-white">
      <div className="mx-auto max-w-shell px-6 pb-16 pt-24">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
          <p className="text-h2 max-w-[20ch] lg:col-span-8">{statement.title}</p>
          <div className="lg:col-span-4 lg:justify-self-end">
            <Link
              href={localizedPath(lang, '/contact')}
              className="inline-flex h-12 items-center gap-2 rounded-sm bg-white px-6 text-copy font-medium text-navy transition-colors duration-150 hover:bg-white/85"
            >
              {statement.cta}
              <ArrowRight size={16} className="rtl:-scale-x-100" />
            </Link>
          </div>
        </div>

        <div className="mt-20 grid gap-12 border-t border-white/15 pt-14 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <Logo />
            <p className="mt-5 max-w-[36ch] text-copy leading-relaxed text-white/75">{f.mission}</p>
            <a
              href={siteConfig.pdf}
              download
              className="mt-6 inline-flex min-h-[44px] items-center gap-2 text-copy font-medium text-white/85 transition-colors hover:text-white"
            >
              <Download size={16} />
              {f.downloadLabel}
            </a>
            <p className="mt-1 text-small text-white/65">{f.downloadNote}</p>
          </div>

          <nav aria-label={f.sitemapTitle}>
            <h2 className={headingCls}>{f.sitemapTitle}</h2>
            <ul className="mt-3 space-y-0.5">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <Link className={linkCls} href={localizedPath(lang, link.href)}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h2 className={headingCls}>{f.contactTitle}</h2>
            <address className="mt-5 space-y-3 text-copy not-italic leading-relaxed text-white/75">
              <div className="space-y-1.5">
                {f.addresses.map((address, index) => (
                  <p key={address}>
                    {index === 0 && isSecureExternalUrl(siteConfig.address.mapUrl) ? (
                      <a
                        className={linkCls}
                        href={siteConfig.address.mapUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {address}
                      </a>
                    ) : (
                      address
                    )}
                  </p>
                ))}
              </div>
              <p>
                {isConfiguredEmail(siteConfig.publicEmail) ? (
                  <a className={linkCls} href={`mailto:${siteConfig.publicEmail}`} dir="ltr">
                    {siteConfig.publicEmail}
                  </a>
                ) : (
                  siteConfig.publicEmail
                )}
              </p>
              <div className="space-y-1">
                <p>
                  {f.phoneLabels.france}:{' '}
                  <a className={linkCls} href={toTelHref(siteConfig.phones.france)} dir="ltr">
                    {siteConfig.phones.france}
                  </a>
                </p>
                <p>
                  {f.phoneLabels.morocco}:{' '}
                  <a className={linkCls} href={toTelHref(siteConfig.phones.morocco)} dir="ltr">
                    {siteConfig.phones.morocco}
                  </a>
                </p>
              </div>
              <p>
                {isSecureExternalUrl(siteConfig.linkedin) ? (
                  <a className={linkCls} href={siteConfig.linkedin} target="_blank" rel="noreferrer">
                    {f.linkedin}
                  </a>
                ) : (
                  f.linkedin
                )}
              </p>
            </address>
          </div>

          <div>
            <h2 className={headingCls}>{f.legalTitle}</h2>
            <ul className="mt-3 space-y-0.5">
              <li>
                <Link className={linkCls} href={localizedPath(lang, '/legal/privacy')}>
                  {content.legal.privacy.hero.title}
                </Link>
              </li>
              <li>
                <Link className={linkCls} href={localizedPath(lang, '/legal/legal-notice')}>
                  {content.legal.legalNotice.hero.title}
                </Link>
              </li>
              <li>
                <Link className={linkCls} href={localizedPath(lang, '/legal/cookies')}>
                  {content.legal.cookies.hero.title}
                </Link>
              </li>
            </ul>
            <div className="mt-6">
              <LanguageSwitcher dark label={content.nav.languageLabel} />
            </div>
          </div>
        </div>

        <div className="mt-16 flex flex-col justify-between gap-3 border-t border-white/15 pt-8 text-small text-white/65 sm:flex-row">
          <p>{f.rights.replace('{year}', String(year))}</p>
          <p className="font-mono uppercase tracking-wide">{siteConfig.domain}</p>
        </div>
      </div>
    </footer>
  )
}
