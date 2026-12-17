import type { Metadata } from 'next'
import { headers } from 'next/headers'
import './globals.css'
import '@fontsource-variable/inter-tight'
import '@fontsource-variable/archivo/wdth.css'
import '@fontsource-variable/noto-sans-arabic'
import { getContent } from '@/lib/content'
import { dirFor, isLocale, localizedPath, type Locale } from '@/lib/i18n'
import { siteConfig } from '@/lib/site'
import { KineticText } from '@/components/KineticText'
import { ButtonLink } from '@/components/ui/ButtonLink'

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
      <body className="site tone-dark">
        <main className="grain relative flex min-h-screen items-center overflow-hidden">
          <div aria-hidden className="grid-bp grid-bp-fade pointer-events-none absolute inset-0" />
          <div aria-hidden className="glow-pool pointer-events-none -bottom-56 start-1/4 h-[36rem] w-[36rem]" />
          <div className="relative mx-auto w-full max-w-shell px-6 py-24">
            <p aria-hidden className="load-in font-display wider text-[clamp(6rem,18vw,14rem)] font-semibold leading-none text-outline">
              404
            </p>
            <KineticText as="h1" load text={nf.title} className="mt-6 max-w-[16ch] font-display wide text-display text-fg" />
            <p className="load-in mt-6 max-w-measure text-lead text-fg-muted" style={{ ['--load-delay' as string]: '420ms' }}>
              {nf.text}
            </p>
            <div className="load-in mt-10" style={{ ['--load-delay' as string]: '560ms' }}>
              <ButtonLink href={localizedPath(lang, '/')}>{nf.home}</ButtonLink>
            </div>
          </div>
        </main>
      </body>
    </html>
  )
}
