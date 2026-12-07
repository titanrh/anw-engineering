import type { Metadata } from 'next'
import { NEWS_URLS, newsItems } from '@/content/news'
import { nuclearContent } from '@/content/nuclear'
import { isLocale, locales, type Locale } from '@/lib/i18n'
import { localizedPageMetadata } from '@/lib/metadata'
import { ExternalLink } from '@/components/ExternalLink'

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
      <section className="border-b hairline bg-paper">
        <div className="mx-auto max-w-shell px-6 pb-16 pt-40 lg:pb-20">
          <h1 className="text-display text-navy">{n.newsPage.title}</h1>
        </div>
      </section>

      <section className="bg-paper">
        <div className="mx-auto max-w-shell px-6 section-pad">
          <ol className="border-t hairline">
            {items.map((item) => (
              <li key={item.id} className="grid gap-6 border-b hairline py-10 lg:grid-cols-12">
                <div className="lg:col-span-4">
                  <p className="font-mono text-small uppercase text-royal">{item.source}</p>
                  <time dateTime={item.isoDate} className="mt-2 block font-mono text-small text-secondary">
                    {item.dateLabel}
                  </time>
                </div>
                <div className="lg:col-span-8">
                  <p className="max-w-measure text-copy text-ink">{item.body}</p>
                  <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2">
                    {item.links.map((link) => (
                      <li key={link.label}>
                        <ExternalLink
                          href={NEWS_URLS[link.urlKey]}
                          lang={link.lang}
                          newTabLabel={n.ui.externalLinkNewTab}
                          className="text-copy"
                        >
                          {link.label}
                        </ExternalLink>
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  )
}
