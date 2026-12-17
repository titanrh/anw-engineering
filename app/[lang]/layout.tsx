import type { Metadata, Viewport } from 'next'
import { notFound } from 'next/navigation'
import { dirFor, isLocale, locales, type Locale } from '@/lib/i18n'
import { getContent } from '@/lib/content'
import { isConfiguredEmail, isSecureExternalUrl, siteConfig } from '@/lib/site'
import { Navbar } from '@/components/Navbar'
import { Footer } from '@/components/Footer'
import { MotionRoot } from '@/components/motion/MotionRoot'
import { RevealObserver } from '@/components/motion/RevealObserver'
import { PointerEffects } from '@/components/motion/PointerEffects'
import { ScrollProgress } from '@/components/motion/ScrollProgress'
import { motionBootScript } from '@/components/motion/motion-pref'
import '../globals.css'

/* Self-hosted variable fonts (Fontsource) — served from our own origin,
   no build-time network dependency. Families are wired to the
   --font-sans / --font-mono tokens in globals.css. */
import '@fontsource-variable/archivo/wdth.css'
import '@fontsource-variable/inter-tight'
import '@fontsource-variable/jetbrains-mono'
import '@fontsource-variable/noto-sans-arabic'

export const viewport: Viewport = {
  themeColor: '#040915',
  colorScheme: 'dark',
}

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
  const c = getContent(lang)
  const url = `${siteConfig.url}/${lang}`

  return {
    metadataBase: new URL(siteConfig.url),
    title: {
      default: c.meta.title,
      template: `%s | ${siteConfig.name}`,
    },
    description: c.meta.description,
    alternates: {
      canonical: url,
      languages: {
        en: `${siteConfig.url}/en`,
        fr: `${siteConfig.url}/fr`,
        ar: `${siteConfig.url}/ar`,
      },
    },
    icons: {
      icon: '/favicon.svg',
      apple: '/apple-touch-icon.png',
    },
    openGraph: {
      type: 'website',
      url,
      siteName: siteConfig.name,
      title: c.meta.title,
      description: c.meta.description,
      images: [{ url: `/${lang}/opengraph-image`, width: 1200, height: 630, alt: siteConfig.name }],
    },
    twitter: {
      card: 'summary_large_image',
      title: c.meta.title,
      description: c.meta.description,
      images: [`/${lang}/opengraph-image`],
    },
  }
}

export default async function LangLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ lang: string }>
}) {
  const { lang: requestedLang } = await params
  if (!isLocale(requestedLang)) notFound()
  const lang = requestedLang as Locale
  const content = getContent(lang)

  /* Organization + ProfessionalService + LocalBusiness (Rabat). */
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${siteConfig.url}/#organization`,
        name: siteConfig.name,
        url: siteConfig.url,
        logo: `${siteConfig.url}/logo.svg`,
        sameAs: isSecureExternalUrl(siteConfig.linkedin) ? [siteConfig.linkedin] : [],
      },
      {
        '@type': 'ProfessionalService',
        '@id': `${siteConfig.url}/#service`,
        name: siteConfig.name,
        url: siteConfig.url,
        ...(isConfiguredEmail(siteConfig.publicEmail) ? { email: siteConfig.publicEmail } : {}),
        telephone: [siteConfig.phones.morocco, siteConfig.phones.france],
        address: {
          '@type': 'PostalAddress',
          streetAddress: siteConfig.address.street,
          postalCode: siteConfig.address.postalCode,
          addressLocality: 'Rabat',
          addressCountry: 'MA',
        },
        areaServed: 'Worldwide',
      },
      {
        '@type': 'LocalBusiness',
        name: `${siteConfig.name} — Rabat design office`,
        telephone: siteConfig.phones.morocco,
        address: {
          '@type': 'PostalAddress',
          streetAddress: siteConfig.address.street,
          postalCode: siteConfig.address.postalCode,
          addressLocality: 'Rabat',
          addressCountry: 'MA',
        },
      },
      {
        '@type': 'LocalBusiness',
        name: `${siteConfig.name} — Paris office`,
        telephone: siteConfig.phones.france,
        address: {
          '@type': 'PostalAddress',
          streetAddress: siteConfig.parisAddress.street,
          postalCode: siteConfig.parisAddress.postalCode,
          addressLocality: 'Paris',
          addressCountry: 'FR',
        },
      },
    ],
  }

  const jsonLdString = JSON.stringify(jsonLd)
    .replace(/</g, '\\u003c')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029')

  return (
    /* suppressHydrationWarning: motionBootScript may set data-motion on <html> before React hydrates. */
    <html lang={lang} dir={dirFor(lang)} suppressHydrationWarning>
      <body className="site tone-dark">
        <script dangerouslySetInnerHTML={{ __html: motionBootScript }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString }} />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[80] focus:rounded-full focus:bg-glow focus:px-5 focus:py-3 focus:font-semibold focus:text-void"
        >
          {content.nav.skip}
        </a>
        <MotionRoot>
          <ScrollProgress />
          <Navbar content={{ nav: content.nav }} lang={lang} />
          <main id="main">{children}</main>
          <Footer
            content={{
              nav: content.nav,
              footer: content.footer,
              motion: content.motion,
              home: { ctaBand: content.home.ctaBand },
              legal: {
                privacy: { hero: { title: content.legal.privacy.hero.title } },
                legalNotice: { hero: { title: content.legal.legalNotice.hero.title } },
                cookies: { hero: { title: content.legal.cookies.hero.title } },
              },
            }}
            lang={lang}
          />
        </MotionRoot>
        <RevealObserver />
        <PointerEffects />
      </body>
    </html>
  )
}
