import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { FR_EXTERNAL_URLS, frNewsItems } from '@/content/fr-news'
import { frNuclearContent } from '@/content/fr-nuclear'
import { siteConfig } from '@/lib/site'
import { ExternalLink } from '@/components/ExternalLink'

export function generateStaticParams() {
  return [{ lang: 'fr' }]
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>
}): Promise<Metadata> {
  const { lang } = await params
  if (lang !== 'fr') notFound()

  const url = `${siteConfig.url}/fr/news`
  const title = frNuclearContent.newsPage.title
  const description = frNuclearContent.newsPage.description

  return {
    title,
    description,
    alternates: {
      canonical: url,
    },
    openGraph: {
      type: 'website',
      url,
      siteName: siteConfig.name,
      title: `${title} | ${siteConfig.name}`,
      description,
      images: [{ url: '/fr/opengraph-image', width: 1200, height: 630, alt: siteConfig.name }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} | ${siteConfig.name}`,
      description,
      images: ['/fr/opengraph-image'],
    },
  }
}

export default async function NewsPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params
  if (lang !== 'fr') notFound()

  return (
    <>
      <section className="border-b hairline bg-paper">
        <div className="mx-auto max-w-shell px-6 pb-16 pt-40 lg:pb-20">
          <h1 className="text-display text-navy">{frNuclearContent.newsPage.title}</h1>
        </div>
      </section>

      <section className="bg-paper">
        <div className="mx-auto max-w-shell px-6 section-pad">
          <ol className="border-t hairline">
            {frNewsItems.map((item) => (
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
                        <ExternalLink href={FR_EXTERNAL_URLS[link.urlKey]} lang={link.lang} className="text-copy">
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
