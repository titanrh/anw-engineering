import type { Metadata } from 'next'
import Image from 'next/image'
import localFont from 'next/font/local'
import { getContent } from '@/lib/content'
import { nuclearContent } from '@/content/nuclear'
import type { Locale } from '@/lib/i18n'
import { localizedPageMetadata } from '@/lib/metadata'
import { PageHero } from '@/components/PageHero'
import { SectionHeader } from '@/components/SectionHeader'
import { RowList } from '@/components/RowList'
import { Reveal } from '@/components/Reveal'
import { KineticText } from '@/components/KineticText'
import { Section } from '@/components/ui/Section'

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params
  return localizedPageMetadata(lang, '/about', (c) => ({ title: c.about.hero.title, description: c.about.hero.intro }))
}

const arabicQuoteFont = localFont({
  src: '../../../node_modules/@fontsource-variable/noto-sans-arabic/files/noto-sans-arabic-arabic-wght-normal.woff2',
  display: 'swap',
  weight: '100 900',
  fallback: ['Tahoma', 'Arial', 'sans-serif'],
})

const LATIN_FOUNDER_NAME = 'Anwar Ouazzani-Chahdi'

function renderArabicAttribution(attribution: string) {
  const index = attribution.indexOf(LATIN_FOUNDER_NAME)
  if (index === -1) return attribution
  return (
    <>
      {attribution.slice(0, index)}
      <bdi>{LATIN_FOUNDER_NAME}</bdi>
      {attribution.slice(index + LATIN_FOUNDER_NAME.length)}
    </>
  )
}

export default async function AboutPage({ params }: { params: Promise<{ lang: Locale }> }) {
  const { lang } = await params
  const c = getContent(lang)
  const a = c.about
  const n = nuclearContent[lang]
  const storyParagraphs = [
    n.home.aboutAdditions[0],
    a.story.paragraphs[2],
    ...n.home.aboutAdditions.slice(1),
  ]

  return (
    <>
      <PageHero eyebrow={a.hero.eyebrow} title={a.hero.title} intro={a.hero.intro} />

      {/* ── Story: editorial split, header holds while the text scrolls ── */}
      <Section tone="light" sheet>
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-32">
              <SectionHeader eyebrow={a.story.eyebrow} title={a.story.title} />
            </div>
          </div>
          <div className="space-y-6 lg:col-span-7 lg:col-start-6">
            {storyParagraphs.map((p, i) => (
              <Reveal key={i} delay={i * 0.06}>
                <p className={i === 0 ? 'max-w-measure text-lead text-fg' : 'max-w-measure text-copy text-fg-body'}>{p}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </Section>

      {/* ── Founder ──────────────────────────────────────────────────── */}
      <Section tone="dark" sheet glow grid>
        <div className="grid gap-14 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <Reveal variant="clip">
              <figure className="relative mx-auto max-w-sm lg:mx-0">
                <div aria-hidden className="absolute -inset-3 rounded-[2rem] border border-line" />
                <div aria-hidden className="absolute -inset-px rounded-panel bg-gradient-to-b from-glow/50 via-transparent to-gold/40" />
                <div className="relative aspect-[4/5] overflow-hidden rounded-panel bg-surface-raised">
                  <Image src="/images/founder.jpg" alt={a.founder.photoAlt} fill sizes="(min-width: 1024px) 384px, 90vw" className="object-cover object-top" />
                </div>
              </figure>
            </Reveal>
          </div>
          <div className="lg:col-span-7">
            <Reveal as="p" variant="fade" className="eyebrow">
              {a.founder.eyebrow}
            </Reveal>
            <KineticText as="h2" text={a.founder.name} className="mt-5 font-display wide text-h2 text-fg" />
            <Reveal as="p" delay={0.1} className="mt-3 text-copy font-medium text-accent">
              {a.founder.role}
            </Reveal>
            <Reveal delay={0.18} className="mt-10">
              <blockquote className="relative max-w-measure">
                <span aria-hidden className="absolute -top-8 start-0 font-display text-[5.5rem] leading-none text-gold/50">
                  “
                </span>
                <p className="relative font-display text-[clamp(1.375rem,2.2vw,1.875rem)] font-medium leading-snug tracking-[-0.015em] text-fg">
                  {a.founder.quote.text}
                </p>
                <footer className="mt-5 text-copy text-fg-muted">
                  {lang === 'ar' ? renderArabicAttribution(a.founder.quote.attribution) : a.founder.quote.attribution}
                </footer>
              </blockquote>
              {lang !== 'ar' && (
                <p
                  lang="ar"
                  dir="rtl"
                  className={`${arabicQuoteFont.className} mt-8 max-w-measure border-t border-line pt-6 text-right text-lead font-normal leading-[1.9] tracking-normal text-fg-body`}
                >
                  {a.founder.quote.ar}
                  <span className="mt-2 block text-copy leading-[1.9] text-fg-muted">
                    {renderArabicAttribution(a.founder.quote.attributionAr)}
                  </span>
                </p>
              )}
            </Reveal>
          </div>
        </div>
      </Section>

      {/* ── Principles ───────────────────────────────────────────────── */}
      <Section tone="mist" sheet>
        <SectionHeader eyebrow={a.principles.eyebrow} title={a.principles.title} />
        <div className="mt-14">
          <RowList items={a.principles.items} />
        </div>
      </Section>
    </>
  )
}
