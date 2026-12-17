import type { Metadata } from 'next'
import { headers } from 'next/headers'
import { getContent } from '@/lib/content'
import { isLocale, localizedPath, type Locale } from '@/lib/i18n'
import { BlueprintMark } from '@/components/BlueprintMark'
import { KineticText } from '@/components/KineticText'
import { ButtonLink } from '@/components/ui/ButtonLink'

export const metadata: Metadata = {
  robots: { index: false, follow: false },
}

/** Localized not-found boundary for routes inside the [lang] segment. */
export default async function LocalizedNotFound() {
  const requestedLocale = (await headers()).get('x-anw-locale') ?? 'en'
  const lang: Locale = isLocale(requestedLocale) ? requestedLocale : 'en'
  const nf = getContent(lang).notFound

  return (
    <section className="tone-dark grain relative flex min-h-[100svh] items-center overflow-hidden">
      <div aria-hidden className="grid-bp grid-bp-fade pointer-events-none absolute inset-0" />
      <div aria-hidden className="glow-pool pointer-events-none -bottom-56 start-1/4 h-[36rem] w-[36rem]" />
      <BlueprintMark className="pointer-events-none absolute -end-32 top-1/2 hidden h-[40rem] w-[40rem] -translate-y-1/2 text-glow/60 lg:block" />
      <div className="relative mx-auto w-full max-w-shell px-6 pb-24 pt-36">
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
    </section>
  )
}
