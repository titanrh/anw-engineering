import type { Metadata } from 'next'
import Link from 'next/link'
import { headers } from 'next/headers'
import './globals.css'
import '@fontsource-variable/inter-tight'
import '@fontsource-variable/noto-sans-arabic'
import { getContent } from '@/lib/content'
import { dirFor, isLocale, localizedPath, type Locale } from '@/lib/i18n'
import { siteConfig } from '@/lib/site'

export const metadata: Metadata = {
  title: `404 | ${siteConfig.name}`,
  robots: { index: false, follow: false },
}

/** Root 404 for unmatched URLs, rendered with a complete localized document shell. */
export default async function NotFound() {
  const requestedLocale = (await headers()).get('x-anw-locale') ?? 'en'
  const lang: Locale = isLocale(requestedLocale) ? requestedLocale : 'en'
  const nf = getContent(lang).notFound

  return (
    <html lang={lang} dir={dirFor(lang)}>
      <body>
        <main className="min-h-screen bg-paper">
          <div className="mx-auto max-w-[1280px] px-6 pb-32 pt-48">
            <p className="font-mono text-small uppercase tracking-[0.08em] text-secondary">404</p>
            <h1 className="mt-5 max-w-[16ch] text-display font-medium leading-[1.02] tracking-[-0.03em] text-navy">
              {nf.title}
            </h1>
            <p className="mt-6 max-w-[62ch] text-copy leading-relaxed text-secondary">{nf.text}</p>
            <Link
              href={localizedPath(lang, '/')}
              className="mt-10 inline-flex h-12 items-center rounded-sm bg-navy px-8 text-copy font-medium text-white transition-colors duration-150 hover:bg-royal"
            >
              {nf.home}
            </Link>
          </div>
        </main>
      </body>
    </html>
  )
}
