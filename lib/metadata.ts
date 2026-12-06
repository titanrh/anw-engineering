import type { Metadata } from 'next'
import { getContent, type Content } from './content'
import { isLocale, type Locale } from './i18n'
import { siteConfig } from './site'

/**
 * Builds per-page localized metadata (unique title, description, canonical URL,
 * hreflang alternates, OpenGraph and Twitter cards) from a safe locale lookup.
 */
export function localizedPageMetadata(
  requestedLang: string,
  route: string,
  pick: (content: Content) => { title: string; description?: string },
): Metadata {
  const lang: Locale = isLocale(requestedLang) ? requestedLang : 'en'
  const content = getContent(lang)
  const { title, description } = pick(content)
  const cleanDesc =
    description && description.trim() && !description.trim().toLowerCase().startsWith('[placeholder')
      ? description.trim()
      : content.meta.description
  const normalizedRoute = route === '/' ? '' : route
  const url = `${siteConfig.url}/${lang}${normalizedRoute}`

  return {
    title,
    description: cleanDesc,
    alternates: {
      canonical: url,
      languages: {
        en: `${siteConfig.url}/en${normalizedRoute}`,
        fr: `${siteConfig.url}/fr${normalizedRoute}`,
        ar: `${siteConfig.url}/ar${normalizedRoute}`,
      },
    },
    openGraph: {
      type: 'website',
      url,
      siteName: siteConfig.name,
      title: `${title} | ${siteConfig.name}`,
      description: cleanDesc,
      images: [{ url: `/${lang}/opengraph-image`, width: 1200, height: 630, alt: siteConfig.name }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} | ${siteConfig.name}`,
      description: cleanDesc,
      images: [`/${lang}/opengraph-image`],
    },
  }
}
