import type { Metadata } from 'next'
import { getContent } from '@/lib/content'
import { nuclearContent } from '@/content/nuclear'
import { NewTabNote } from '@/components/ExternalLink'
import type { Locale } from '@/lib/i18n'
import { localizedPageMetadata } from '@/lib/metadata'
import { isConfiguredEmail, isSecureExternalUrl, siteConfig, toTelHref } from '@/lib/site'
import { PageHero } from '@/components/PageHero'
import { SectionHeader } from '@/components/SectionHeader'
import { ContactForm } from '@/components/ContactForm'
import { MapPlaceholder } from '@/components/MapPlaceholder'
import { Reveal } from '@/components/Reveal'
import { Section } from '@/components/ui/Section'

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params
  return localizedPageMetadata(lang, '/contact', (c) => ({ title: c.contact.hero.title, description: c.contact.hero.intro }))
}

export default async function ContactPage({ params }: { params: Promise<{ lang: Locale }> }) {
  const { lang } = await params
  const c = getContent(lang)
  const o = c.contact.office

  const phoneItems = [
    { label: o.phoneLabels.france, number: siteConfig.phones.france },
    { label: o.phoneLabels.morocco, number: siteConfig.phones.morocco },
  ]

  type OfficeRow = {
    label: string
    value?: string
    href?: string
    phones?: { label: string; number: string }[]
  }

  const rows: OfficeRow[] = [
    ...o.addresses.map((addr, index) => ({
      label: addr.label,
      value: addr.value,
      href:
        index === 0 && isSecureExternalUrl(siteConfig.address.mapUrl)
          ? siteConfig.address.mapUrl
          : undefined,
    })),
    { label: o.emailLabel, value: siteConfig.publicEmail, href: isConfiguredEmail(siteConfig.publicEmail) ? `mailto:${siteConfig.publicEmail}` : undefined },
    { label: o.phoneLabel, phones: phoneItems },
    { label: o.linkedinLabel, value: o.linkedinText, href: isSecureExternalUrl(siteConfig.linkedin) ? siteConfig.linkedin : undefined },
  ]

  return (
    <>
      <PageHero eyebrow={c.contact.hero.eyebrow} title={c.contact.hero.title} intro={c.contact.hero.intro} />

      <Section tone="light" sheet>
        <div className="grid gap-16 lg:grid-cols-12">
          {/* ── Form ─────────────────────────────────────────────────── */}
          <Reveal className="min-w-0 lg:col-span-7">
            <div className="rounded-sheet border border-line bg-surface-raised p-6 shadow-[0_40px_80px_-60px_rgba(10,31,75,0.5)] sm:p-10">
              <ContactForm content={{ form: c.contact.form, honeypotLabel: c.contact.honeypotLabel }} lang={lang} />
            </div>
          </Reveal>

          {/* ── Rabat design office ──────────────────────────────────── */}
          <aside className="min-w-0 lg:col-span-5">
            <SectionHeader eyebrow={o.eyebrow} title={o.title} />
            <Reveal delay={0.08} variant="clip" className="mt-10">
              <MapPlaceholder label={o.mapLabel} newTabLabel={nuclearContent[lang].ui.externalLinkNewTab} />
            </Reveal>
            <Reveal delay={0.12}>
              <dl className="mt-10 border-t border-line">
                {rows.map((row) => (
                  <div key={row.label} className="grid grid-cols-[96px_minmax(0,1fr)] gap-4 border-b border-line py-5 sm:grid-cols-[120px_minmax(0,1fr)]">
                    <dt className="text-small font-medium text-fg-muted">{row.label}</dt>
                    <dd className="min-w-0 break-words text-copy text-fg">
                      {row.phones ? (
                        <div className="space-y-1">
                          {row.phones.map((p) => (
                            <p key={p.label}>
                              {p.label}:{' '}
                              <a href={toTelHref(p.number)} dir="ltr" className="link-slide font-medium text-accent">
                                {p.number}
                              </a>
                            </p>
                          ))}
                        </div>
                      ) : row.href ? (
                        <a
                          href={row.href}
                          {...(row.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                          {...(row.href.startsWith('mailto:') ? { dir: 'ltr' } : {})}
                          className="link-slide font-medium text-accent"
                        >
                          {row.value}
                          {row.href.startsWith('http') && (
                            <NewTabNote label={nuclearContent[lang].ui.externalLinkNewTab} />
                          )}
                        </a>
                      ) : (
                        row.value
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          </aside>
        </div>
      </Section>
    </>
  )
}
