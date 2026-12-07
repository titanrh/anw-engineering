import type { Metadata } from 'next'
import { getContent } from '@/lib/content'
import type { Locale } from '@/lib/i18n'
import { localizedPageMetadata } from '@/lib/metadata'
import { isConfiguredEmail, isSecureExternalUrl, siteConfig, toTelHref } from '@/lib/site'
import { PageHero } from '@/components/PageHero'
import { SectionHeader } from '@/components/SectionHeader'
import { ContactForm } from '@/components/ContactForm'
import { MapPlaceholder } from '@/components/MapPlaceholder'
import { Reveal } from '@/components/Reveal'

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
      <PageHero index="01" eyebrow={c.contact.hero.eyebrow} title={c.contact.hero.title} intro={c.contact.hero.intro} />

      <section className="bg-paper">
        <div className="mx-auto grid max-w-shell gap-16 px-6 section-pad lg:grid-cols-12">
          {/* ── Form ─────────────────────────────────────────────────── */}
          <Reveal className="min-w-0 lg:col-span-7">
            <ContactForm content={{ form: c.contact.form, honeypotLabel: c.contact.honeypotLabel }} lang={lang} />
          </Reveal>

          {/* ── Rabat design office ──────────────────────────────────── */}
          <aside className="min-w-0 lg:col-span-5">
            <SectionHeader index="02" eyebrow={o.eyebrow} title={o.title} />
            <Reveal delay={0.08} className="mt-10">
              <MapPlaceholder label={o.mapLabel} />
            </Reveal>
            <Reveal delay={0.12}>
              <dl className="mt-10 border-t hairline">
                {rows.map((row) => (
                  <div key={row.label} className="grid grid-cols-[96px_minmax(0,1fr)] gap-4 border-b hairline py-5 sm:grid-cols-[110px_minmax(0,1fr)]">
                    <dt className="font-mono text-small uppercase text-secondary">{row.label}</dt>
                    <dd className="min-w-0 break-words text-copy text-navy">
                      {row.phones ? (
                        <div className="space-y-1">
                          {row.phones.map((p) => (
                            <p key={p.label}>
                              {p.label}:{' '}
                              <a href={toTelHref(p.number)} dir="ltr" className="link-slide font-medium text-royal">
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
                          className="link-slide font-medium text-royal"
                        >
                          {row.value}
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
      </section>
    </>
  )
}
