import Link from 'next/link'
import { Download } from 'lucide-react'
import { Logo } from './Logo'
import { LanguageSwitcher } from './LanguageSwitcher'
import { KineticText } from './KineticText'
import { Reveal } from './Reveal'
import { ButtonLink } from './ui/ButtonLink'
import { MotionToggle } from './motion/MotionToggle'
import { NewTabNote } from './ExternalLink'
import { nuclearContent } from '@/content/nuclear'
import { localizedPath, type Locale } from '@/lib/i18n'
import { isConfiguredEmail, isSecureExternalUrl, siteConfig, toTelHref } from '@/lib/site'
import type { Content } from '@/lib/content'

/**
 * Footer: the closing statement and CTA (shared by every page), four quiet
 * columns, and an oversized outlined wordmark that fills with Cherenkov light
 * on hover.
 */
type FooterContent = {
  nav: Content['nav']
  footer: Content['footer']
  motion: Content['motion']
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
    const newsLink = nuclearContent[lang].navNewsLink
    const contactIdx = content.nav.links.findIndex((l) => l.href === '/contact')
    if (contactIdx === -1) return [...content.nav.links, newsLink]
    return [
      ...content.nav.links.slice(0, contactIdx),
      newsLink,
      ...content.nav.links.slice(contactIdx),
    ]
  })()

  const newTab = <NewTabNote label={nuclearContent[lang].ui.externalLinkNewTab} />
  const headingCls = 'text-small font-semibold text-fg'
  const linkCls =
    'link-slide inline-flex min-h-[44px] items-center text-copy text-fg-muted transition-colors duration-200 hover:text-fg'

  return (
    <footer className="tone-abyss grain sheet relative overflow-hidden">
      <div aria-hidden className="grid-bp grid-bp-fade pointer-events-none absolute inset-0" />
      <div aria-hidden className="glow-pool pointer-events-none inset-x-0 -top-64 mx-auto h-[44rem] w-[44rem] opacity-80" />

      <div className="relative mx-auto max-w-shell px-6 pb-10 pt-28 lg:pt-36">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-end">
          <KineticText
            as="p"
            text={statement.title}
            className="max-w-[20ch] font-display wide text-[clamp(2.25rem,5vw,4.5rem)] font-semibold leading-[1.02] tracking-[-0.03em] text-fg lg:col-span-8"
          />
          <Reveal delay={0.25} className="lg:col-span-4">
            <p className="max-w-measure text-copy text-fg-muted">{statement.text}</p>
            <ButtonLink href={localizedPath(lang, '/contact')} className="mt-8">
              {statement.cta}
            </ButtonLink>
          </Reveal>
        </div>

        <div className="mt-24 grid gap-12 border-t border-line pt-14 md:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Link href={localizedPath(lang, '/')} aria-label={content.nav.homeLabel} className="group inline-flex rounded-full">
              <Logo />
            </Link>
            <p className="mt-6 max-w-[36ch] text-copy text-fg-muted">{f.mission}</p>
            <a
              href={siteConfig.pdf}
              download
              className="group mt-6 inline-flex min-h-[44px] items-center gap-3 rounded-full border border-line py-2 pe-5 ps-2 text-small font-semibold text-fg transition-colors duration-200 hover:border-accent/60 hover:bg-accent/10"
            >
              <span className="grid h-8 w-8 place-items-center rounded-full bg-accent text-accent-contrast transition-transform duration-300 group-hover:translate-y-0.5">
                <Download size={15} aria-hidden />
              </span>
              <span>
                {f.downloadLabel}
                <span className="block text-micro font-medium text-fg-muted">{f.downloadNote}</span>
              </span>
            </a>
          </div>

          <nav aria-label={f.sitemapTitle} className="lg:col-span-2">
            <h2 className={headingCls}>{f.sitemapTitle}</h2>
            <ul className="mt-3">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <Link className={linkCls} href={localizedPath(lang, link.href)}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="lg:col-span-3">
            <h2 className={headingCls}>{f.contactTitle}</h2>
            <address className="mt-5 space-y-4 text-copy not-italic text-fg-muted">
              <div className="space-y-2">
                {f.addresses.map((address, index) => (
                  <p key={address}>
                    {index === 0 && isSecureExternalUrl(siteConfig.address.mapUrl) ? (
                      <a className={linkCls} href={siteConfig.address.mapUrl} target="_blank" rel="noopener noreferrer">
                        {address}
                        {newTab}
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
                  <a className={linkCls} href={siteConfig.linkedin} target="_blank" rel="noopener noreferrer">
                    {f.linkedin}
                    {newTab}
                  </a>
                ) : (
                  f.linkedin
                )}
              </p>
            </address>
          </div>

          <div className="lg:col-span-3">
            <h2 className={headingCls}>{f.legalTitle}</h2>
            <ul className="mt-3">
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
            <div className="mt-8">
              <LanguageSwitcher label={content.nav.languageLabel} />
            </div>
          </div>
        </div>

        <div aria-hidden className="footer-wordmark mt-24 select-none overflow-hidden">
          <p className="font-display wide whitespace-nowrap text-[clamp(2.5rem,8.6vw,7.75rem)] font-bold leading-[0.85] tracking-[-0.05em]">
            ANW Engineering
          </p>
        </div>

        <div className="mt-10 flex flex-col gap-4 border-t border-line pt-8 text-small text-fg-muted sm:flex-row sm:items-center sm:justify-between">
          <p>{f.rights.replace('{year}', String(year))}</p>
          <MotionToggle pauseLabel={content.motion.pause} playLabel={content.motion.play} />
          <p className="font-mono text-micro uppercase tracking-[0.12em]">{siteConfig.domain}</p>
        </div>
      </div>
    </footer>
  )
}
