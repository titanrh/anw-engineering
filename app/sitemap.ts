import type { MetadataRoute } from 'next'
import { locales } from '@/lib/i18n'
import { featureFlags, siteConfig } from '@/lib/site'

const routes = [
  '',
  '/about',
  '/expertise',
  '/how-we-work',
  '/engagement-models',
  '/engagement-models/dedicated-centre',
  '/quality',
  '/catalogue',
  '/contact',
  '/legal/privacy',
  '/legal/legal-notice',
  '/legal/cookies',
]

export default function sitemap(): MetadataRoute.Sitemap {
  const allRoutes = featureFlags.showHtrPage ? [...routes, '/htr-pm600'] : routes
  const localizedEntries = allRoutes.flatMap((route) =>
    locales.map((lang) => ({
      url: `${siteConfig.url}/${lang}${route}`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: route === '' ? 1 : 0.8,
      alternates: {
        languages: {
          en: `${siteConfig.url}/en${route}`,
          fr: `${siteConfig.url}/fr${route}`,
          ar: `${siteConfig.url}/ar${route}`,
        },
      },
    }))
  )
  return [
    ...localizedEntries,
    {
      url: `${siteConfig.url}/fr/news`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    },
  ]
}
