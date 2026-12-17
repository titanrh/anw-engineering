import type { Metadata } from 'next'
import { NEWS_URLS, newsItems } from '@/content/news'
import { nuclearContent } from '@/content/nuclear'
import { isLocale, locales, type Locale } from '@/lib/i18n'
import { localizedPageMetadata } from '@/lib/metadata'
import { ExternalLink } from '@/components/ExternalLink'
import { PageHero } from '@/components/PageHero'
import { Reveal } from '@/components/Reveal'
import { Section } from '@/components/ui/Section'

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>
}): Promise<Metadata> {
  const { lang: requestedLang } = await params
  const lang: Locale = isLocale(requestedLang) ? requestedLang : 'en'
  const newsPage = nuclearContent[lang].newsPage

  return localizedPageMetadata(lang, '/news', () => ({
    title: newsPage.title,
    description: newsPage.description,
  }))
}

export default async function NewsPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang: requestedLang } = await params
  const lang: Locale = isLocale(requestedLang) ? requestedLang : 'en'
  const n = nuclearContent[lang]
  const items = newsItems[lang]

  return (
    <>
      <PageHero title={n.newsPage.title} intro={n.newsPage.description} />

      <Section tone="light" sheet>
        <ol className="relative space-y-5 ps-8 sm:ps-12">
          <span aria-hidden className="absolute bottom-4 start-[7px] top-4 w-px bg-gradient-to-b from-accent via-line to-transparent sm:start-[11px]" />
          {items.map((item, i) => (
            <Reveal as="li" key={item.id} delay={Math.min(i, 4) * 0.06} className="relative">
              <span
                aria-hidden
                className="absolute -start-8 top-9 h-[15px] w-[15px] rounded-full border-2 border-accent bg-surface sm:-start-12 sm:top-10 sm:h-[23px] sm:w-[23px]"
              />
              <article data-spotlight="" className="panel grid gap-6 p-7 sm:p-9 lg:grid-cols-12">
                <div className="lg:col-span-4">
                  <p className="text-copy font-semibold text-accent">{item.source}</p>
                  <time dateTime={item.isoDate} className="mt-2 block font-mono text-small text-fg-muted">
                    {item.dateLabel}
                  </time>
                </div>
                <div className="lg:col-span-8">
                  <p className="max-w-measure text-copy text-fg-body">{item.body}</p>
                  <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 border-t border-line pt-5">
                    {item.links.map((link) => (
                      <li key={link.label}>
                        <ExternalLink href={NEWS_URLS[link.urlKey]} lang={link.lang} newTabLabel={n.ui.externalLinkNewTab} className="text-copy">
                          {link.label}
                        </ExternalLink>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            </Reveal>
          ))}
        </ol>
      </Section>
    </>
  )
}
