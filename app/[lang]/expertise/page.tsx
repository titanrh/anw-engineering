import type { Metadata } from 'next'
import { Fragment } from 'react'
import { Check } from 'lucide-react'
import { getContent } from '@/lib/content'
import { NEWS_URLS } from '@/content/news'
import { nuclearContent } from '@/content/nuclear'
import type { Locale } from '@/lib/i18n'
import { localizedPageMetadata } from '@/lib/metadata'
import { ExternalLink } from '@/components/ExternalLink'
import { PageHero } from '@/components/PageHero'
import { SectionHeader } from '@/components/SectionHeader'
import { Reveal } from '@/components/Reveal'

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params
  return localizedPageMetadata(lang, '/expertise', (c) => ({ title: c.expertise.hero.title, description: c.expertise.hero.intro }))
}

export default async function ExpertisePage({ params }: { params: Promise<{ lang: Locale }> }) {
  const { lang } = await params
  const c = getContent(lang)
  const e = c.expertise
  const n = nuclearContent[lang]
  const entries = n.expertiseEntries
  const existingOffset = entries.length

  return (
    <>
      <PageHero index="01" eyebrow={e.hero.eyebrow} title={e.hero.title} intro={e.hero.intro} />

      {/* ── Expertise areas ──────────────────────────────────────────── */}
      <section className="bg-paper">
        <div className="mx-auto max-w-shell px-6 section-pad">
          {entries.map((entry, i) => (
            <Reveal key={entry.title}>
              <article className="border-t hairline py-14 first:border-t-0 first:pt-0">
                <p className="font-mono text-small text-royal">{String(i + 1).padStart(2, '0')}</p>
                <h2 className="mt-4 text-h2 text-navy">{entry.title}</h2>
                <p className="mt-5 max-w-measure text-copy text-ink">{entry.paragraph}</p>
                <p className="mt-4 max-w-measure text-copy text-secondary">
                  <strong className="font-semibold text-navy">{entry.deliverablesLabel}</strong>{' '}
                  {entry.deliverablesText}
                </p>
                {entry.criticalityLabel && entry.criticalityText && (
                  <p className="mt-4 max-w-measure text-copy text-ink">
                    <strong className="font-semibold text-navy">{entry.criticalityLabel}</strong>{' '}
                    {entry.criticalityText}
                  </p>
                )}
                {entry.safetyLinksLabel && entry.safetyLinks && (
                  <p className="mt-4 max-w-measure text-copy text-ink">
                    <strong className="font-semibold text-navy">{entry.safetyLinksLabel}</strong>{' '}
                    <ExternalLink
                      href={NEWS_URLS[entry.safetyLinks[0].urlKey]}
                      lang={entry.safetyLinks[0].lang}
                      newTabLabel={n.ui.externalLinkNewTab}
                    >
                      {entry.safetyLinks[0].label}
                    </ExternalLink>{' '}
                    {lang === 'fr' ? 'et' : lang === 'ar' ? 'و' : 'and'}{' '}
                    <ExternalLink
                      href={NEWS_URLS[entry.safetyLinks[1].urlKey]}
                      lang={entry.safetyLinks[1].lang}
                      newTabLabel={n.ui.externalLinkNewTab}
                    >
                      {entry.safetyLinks[1].label}
                    </ExternalLink>
                  </p>
                )}
                {entry.callout && (
                  <aside className="mt-6 max-w-measure border hairline border-s-2 border-s-royal bg-mist p-6 sm:p-8">
                    <h3 className="text-h3 text-navy">{entry.callout.title}</h3>
                    <p className="mt-3 text-copy text-ink">{entry.callout.text}</p>
                    <p className="mt-4 text-copy text-ink">
                      <strong className="font-semibold text-navy">{entry.callout.linksLabel}</strong>{' '}
                      {entry.callout.links.map((link, linkIdx) => (
                        <Fragment key={link.label}>
                          {linkIdx > 0 && (
                            linkIdx === entry.callout!.links.length - 1
                              ? lang === 'fr'
                                ? ' et '
                                : lang === 'ar'
                                  ? ' و '
                                  : ' and '
                              : ', '
                          )}
                          <ExternalLink
                            href={NEWS_URLS[link.urlKey]}
                            lang={link.lang}
                            newTabLabel={n.ui.externalLinkNewTab}
                          >
                            {link.label}
                          </ExternalLink>
                        </Fragment>
                      ))}
                    </p>
                  </aside>
                )}
              </article>
            </Reveal>
          ))}

          {e.sections.map((section, i) => {
            const indexNumber = existingOffset + i
            return (
              <Reveal key={section.title}>
                <article
                  className={`grid gap-10 border-t hairline py-14 first:border-t-0 first:pt-0 lg:grid-cols-12 ${
                    indexNumber % 2 ? 'lg:[&>*:first-child]:order-2' : ''
                  }`}
                >
                  <div className="lg:col-span-6">
                    <p className="font-mono text-small text-royal">{String(indexNumber + 1).padStart(2, '0')}</p>
                    <h2 className="mt-4 text-h2 text-navy">{section.title}</h2>
                    <p className="mt-5 max-w-measure text-copy text-secondary">{section.text}</p>
                  </div>
                  <ul className="space-y-4 self-center lg:col-span-5 lg:col-start-8">
                    {section.points.map((point) => (
                      <li key={point} className="flex items-baseline gap-3 text-copy text-ink">
                        <Check size={16} className="shrink-0 translate-y-[2px] text-royal" aria-hidden />
                        {point}
                      </li>
                    ))}
                  </ul>
                </article>
              </Reveal>
            )
          })}
        </div>
      </section>

      {/* ── Tools and methods: quiet mono grid ───────────────────────── */}
      <section className="bg-mist">
        <div className="mx-auto max-w-shell px-6 section-pad">
          <SectionHeader index="02" eyebrow={e.tools.eyebrow} title={e.tools.title} />
          <Reveal className="mt-12">
            <p className="font-mono text-copy leading-loose text-navy">
              {e.tools.items.join(' / ')}
            </p>
          </Reveal>
        </div>
      </section>
    </>
  )
}
