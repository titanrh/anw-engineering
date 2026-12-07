import type { Metadata } from 'next'
import Link from 'next/link'
import { headers } from 'next/headers'
import { getContent } from '@/lib/content'
import { isLocale, localizedPath, type Locale } from '@/lib/i18n'

export const metadata: Metadata = {
  robots: { index: false, follow: false },
}

/** Localized not-found boundary for routes inside the [lang] segment. */
export default async function LocalizedNotFound() {
  const requestedLocale = (await headers()).get('x-anw-locale') ?? 'en'
  const lang: Locale = isLocale(requestedLocale) ? requestedLocale : 'en'
  const nf = getContent(lang).notFound

  return (
    <section className="min-h-[70vh] bg-paper">
      <div className="mx-auto max-w-shell px-6 pb-32 pt-48">
        <p className="font-mono text-small uppercase text-secondary">404</p>
        <h1 className="mt-5 max-w-[16ch] text-display text-navy">{nf.title}</h1>
        <p className="mt-6 max-w-measure text-copy text-secondary">{nf.text}</p>
        <Link
          href={localizedPath(lang, '/')}
          className="mt-10 inline-flex h-12 items-center rounded-sm bg-navy px-8 text-copy font-medium text-white transition-colors duration-150 hover:bg-royal"
        >
          {nf.home}
        </Link>
      </div>
    </section>
  )
}
