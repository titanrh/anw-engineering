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
      <PageHero index="01" eyebrow={a.hero.eyebrow} title={a.hero.title} intro={a.hero.intro} />

      {/* ── Story: editorial split ───────────────────────────────────── */}
      <section className="bg-paper">
        <div className="mx-auto grid max-w-shell gap-12 px-6 section-pad lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHeader index="02" eyebrow={a.story.eyebrow} title={a.story.title} />
          </div>
          <div className="space-y-6 lg:col-span-8">
            {storyParagraphs.map((p, i) => (
              <Reveal key={i} delay={i * 0.06}>
                <p className="max-w-measure text-copy text-ink">{p}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── Founder ──────────────────────────────────────────────────── */}
      <section className="bg-mist">
        <div className="mx-auto grid max-w-shell gap-12 px-6 section-pad lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHeader index="03" eyebrow={a.founder.eyebrow} title={a.founder.name} />
            <p className="mt-4 font-mono text-small uppercase text-secondary">{a.founder.role}</p>
            <figure className="mt-8 max-w-xs">
              <div className="relative aspect-[4/5] overflow-hidden border hairline bg-paper">
                <Image
                  src="/images/founder.jpg"
                  alt={a.founder.photoAlt}
                  fill
                  sizes="320px"
                  className="object-cover object-top"
                />
              </div>
            </figure>
          </div>
          <div className="lg:col-span-8">
            <Reveal>
              <div className="max-w-measure border-s-2 border-royal ps-6 text-h3">
                <blockquote>
                  <p className="font-normal leading-snug text-navy">{a.founder.quote.text}</p>
                  <footer className="mt-4 text-sm font-normal leading-relaxed tracking-normal text-secondary">
                    {lang === 'ar'
                      ? renderArabicAttribution(a.founder.quote.attribution)
                      : a.founder.quote.attribution}
                  </footer>
                </blockquote>
                {lang !== 'ar' && (
                  <p
                    lang="ar"
                    dir="rtl"
                    className={`${arabicQuoteFont.className} mt-6 border-t hairline pt-5 text-right text-base font-normal leading-[1.9] tracking-normal text-secondary`}
                  >
                    {a.founder.quote.ar}
                    <span className="mt-2 block text-sm leading-[1.9]">
                      {renderArabicAttribution(a.founder.quote.attributionAr)}
                    </span>
                  </p>
                )}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ── Principles ───────────────────────────────────────────────── */}
      <section className="bg-paper">
        <div className="mx-auto max-w-shell px-6 section-pad">
          <SectionHeader index="04" eyebrow={a.principles.eyebrow} title={a.principles.title} />
          <div className="mt-14">
            <RowList items={a.principles.items} />
          </div>
        </div>
      </section>
    </>
  )
}
