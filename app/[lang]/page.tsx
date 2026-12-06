import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { getContent } from '@/lib/content'
import { FR_EXTERNAL_URLS, frNewsHomePreviewIds, frNewsItems } from '@/content/fr-news'
import { frNuclearContent } from '@/content/fr-nuclear'
import { localizedPath, type Locale } from '@/lib/i18n'
import { ExternalLink } from '@/components/ExternalLink'
import { SectionHeader } from '@/components/SectionHeader'
import { StatCard } from '@/components/StatCard'
import { RowList } from '@/components/RowList'
import { TimelinePreview } from '@/components/Timeline'
import { Reveal } from '@/components/Reveal'

export default async function HomePage({ params }: { params: Promise<{ lang: Locale }> }) {
  const { lang } = await params
  const c = getContent(lang)
  const h = c.home
  const isFr = lang === 'fr'
  const contactHref = localizedPath(lang, '/contact')
  const previewNews = isFr
    ? frNewsHomePreviewIds.map((id) => {
        const item = frNewsItems.find((entry) => entry.id === id)!
        const link = id === 'item-3' ? item.links[1] : item.links[0]
        return { item, link }
      })
    : []

  return (
    <>
      {/* ── Hero: SMR production hall, navy scrim, headline bottom-left ─ */}
      <section className="relative flex min-h-[100svh] items-end overflow-hidden bg-navy">
        <Image
          src="/images/hero-smr.jpg"
          alt={h.hero.imageAlt}
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="hero-scrim absolute inset-0" aria-hidden />
        <div className="relative mx-auto w-full max-w-shell px-6 pb-20 pt-40">
          <Reveal>
            <p className="font-mono text-small uppercase text-white/60">{h.hero.eyebrow}</p>
            <h1
              className={
                isFr
                  ? 'mt-6 max-w-[22ch] text-[clamp(2rem,4.5vw,3.75rem)] font-medium leading-[1.06] tracking-[-0.03em] text-white'
                  : 'mt-6 max-w-[16ch] text-display text-white'
              }
            >
              {h.hero.title}
            </h1>
            {isFr ? (
              <div className="mt-6 max-w-measure space-y-4 text-copy text-white/75">
                {frNuclearContent.home.heroParagraphs.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>
            ) : (
              <p className="mt-6 max-w-measure text-copy text-white/75">{h.hero.subtitle}</p>
            )}
            <div className="mt-10 flex flex-wrap items-center gap-8">
              <Link
                href={contactHref}
                className="inline-flex h-12 items-center gap-2 rounded-sm bg-white px-8 text-copy font-medium text-navy transition-colors duration-150 hover:bg-white/85"
              >
                {h.hero.primaryCta}
                <ArrowRight size={16} className="rtl:-scale-x-100" />
              </Link>
              <Link
                href={localizedPath(lang, '/expertise')}
                className="link-slide inline-flex min-h-[44px] items-center gap-2 text-copy font-medium text-white"
              >
                {h.hero.secondaryCta}
                <ArrowRight size={16} className="rtl:-scale-x-100" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {isFr && (
        <section className="bg-mist">
          <div className="mx-auto grid max-w-shell gap-8 px-6 section-pad lg:grid-cols-12">
            <h2 className="text-h2 text-navy lg:col-span-5">{frNuclearContent.home.entrust.title}</h2>
            <div className="space-y-5 lg:col-span-7">
              <p className="max-w-measure text-copy text-ink">{frNuclearContent.home.entrust.p1}</p>
              <p className="max-w-measure text-copy text-secondary">
                <strong className="font-semibold text-navy">{frNuclearContent.home.entrust.p2Label}</strong>{' '}
                {frNuclearContent.home.entrust.p2Body}
              </p>
            </div>
          </div>
        </section>
      )}

      <section className="bg-paper">
        <div className="mx-auto grid max-w-shell gap-8 px-6 section-pad lg:grid-cols-12">
          <p className="font-mono text-small uppercase text-secondary lg:col-span-3">{h.intro.eyebrow}</p>
          <div className="lg:col-span-9">
            <p className="max-w-measure text-copy text-ink">{h.intro.text}</p>
            <blockquote className="mt-8 max-w-measure border-s-2 border-royal ps-6 text-h3 leading-snug text-navy">
              {h.intro.quote}
            </blockquote>
            {isFr && (
              <div className="mt-8 max-w-measure space-y-5 text-copy text-ink">
                {frNuclearContent.home.aboutAdditions.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ── Stats: one row, hairline above, no boxes ─────────────────── */}
      <section className="bg-paper">
        <div className="mx-auto max-w-shell px-6 section-pad">
          <SectionHeader index="01" eyebrow={h.stats.eyebrow} title={h.stats.title} />
          <div className="mt-16 grid gap-12 border-t hairline pt-12 sm:grid-cols-3">
            {h.stats.items.map((item, i) => (
              <StatCard key={item.label} value={item.value} suffix={'suffix' in item ? item.suffix : undefined} label={item.label} delay={i * 0.08} />
            ))}
          </div>
        </div>
      </section>

      {/* ── Why clients choose ANW: four numbered statements ─────────── */}
      <section className="bg-mist">
        <div className="mx-auto max-w-shell px-6 section-pad">
          <SectionHeader index="02" eyebrow={h.why.eyebrow} title={h.why.title} />
          <div className="mt-14">
            <RowList items={h.why.items} />
          </div>
        </div>
      </section>

      {/* ── Expertise: rows + mono tool list ─────────────────────────── */}
      <section className="bg-paper">
        <div className="mx-auto max-w-shell px-6 section-pad">
          <SectionHeader index="03" eyebrow={h.expertise.eyebrow} title={h.expertise.title} />
          <div className="mt-14">
            <RowList items={h.expertise.items} />
          </div>
          <Reveal className="mt-14 grid gap-6 lg:grid-cols-12">
            <p className="font-mono text-small uppercase text-secondary lg:col-span-3">{h.expertise.toolsTitle}</p>
            <p className="font-mono text-copy leading-loose text-navy lg:col-span-9">
              {h.expertise.tools.join(' / ')}
            </p>
          </Reveal>
          <Reveal className="mt-10">
            <Link
              href={localizedPath(lang, '/expertise')}
              className="link-slide inline-flex min-h-[44px] items-center gap-2 text-copy font-medium text-royal"
            >
              {h.expertise.cta}
              <ArrowRight size={16} className="rtl:-scale-x-100" />
            </Link>
          </Reveal>
        </div>
      </section>

      {/* ── Lifecycle: dot timeline ──────────────────────────────────── */}
      <section className="bg-mist">
        <div className="mx-auto max-w-shell px-6 section-pad">
          <SectionHeader index="04" eyebrow={h.lifecycle.eyebrow} title={h.lifecycle.title} />
          <div className="mt-16">
            <TimelinePreview steps={h.lifecycle.steps} ariaLabel={h.lifecycle.stagesLabel} />
          </div>
          <Reveal className="mt-12">
            <Link
              href={localizedPath(lang, '/how-we-work')}
              className="link-slide inline-flex min-h-[44px] items-center gap-2 text-copy font-medium text-royal"
            >
              {h.lifecycle.cta}
              <ArrowRight size={16} className="rtl:-scale-x-100" />
            </Link>
          </Reveal>
        </div>
      </section>

      {isFr && (
        <section className="bg-paper">
          <div className="mx-auto grid max-w-shell gap-8 px-6 section-pad lg:grid-cols-12">
            <h2 className="text-h2 text-navy lg:col-span-5">{frNuclearContent.home.cooperation.title}</h2>
            <div className="space-y-5 lg:col-span-7">
              {frNuclearContent.home.cooperation.paragraphs.map((paragraph, index) => (
                <p key={index} className="max-w-measure text-copy text-ink">
                  {paragraph}
                </p>
              ))}
            </div>
          </div>
        </section>
      )}

      {isFr && (
        <section className="bg-mist">
          <div className="mx-auto max-w-shell px-6 section-pad">
            <h2 className="text-h2 text-navy">{frNuclearContent.home.newsPreview.title}</h2>
            <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-3">
              {previewNews.map(({ item, link }) => (
                <article
                  key={item.id}
                  className="flex flex-col justify-between border hairline bg-paper p-6"
                >
                  <div>
                    <p className="font-mono text-small uppercase text-royal">{item.source}</p>
                    <time dateTime={item.isoDate} className="mt-2 block font-mono text-small text-secondary">
                      {item.dateLabel}
                    </time>
                    <p className="mt-4 text-copy text-ink">{item.body}</p>
                  </div>
                  <div className="mt-6 border-t hairline pt-4">
                    <ExternalLink href={FR_EXTERNAL_URLS[link.urlKey]} lang={link.lang} className="text-copy">
                      {link.label}
                    </ExternalLink>
                  </div>
                </article>
              ))}
            </div>
            <div className="mt-10">
              <Link
                href={localizedPath(lang, '/news')}
                className="inline-flex h-12 items-center gap-2 rounded-sm bg-navy px-8 text-copy font-medium text-white transition-colors duration-150 hover:bg-royal"
              >
                {frNuclearContent.home.newsPreview.cta}
                <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* ── Engagement models: rows, dedicated centre marked in royal ── */}
      <section className="bg-paper">
        <div className="mx-auto max-w-shell px-6 section-pad">
          <SectionHeader index="05" eyebrow={h.engagement.eyebrow} title={h.engagement.title} />
          <ol className="mt-14 border-t hairline">
            {h.engagement.items.map((item, i) => (
              <Reveal
                as="li"
                key={item.title}
                delay={i * 0.05}
                className="group grid gap-2 border-b hairline py-7 transition-transform duration-150 hover:translate-x-1 rtl:hover:-translate-x-1 sm:grid-cols-12 sm:gap-6 sm:py-8"
              >
                <span className="font-mono text-small text-royal sm:col-span-1">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div className="sm:col-span-7">
                  <h3 className="text-h3 text-navy">{item.title}</h3>
                  {'badge' in item && item.badge && (
                    <p className="mt-2 font-mono text-small uppercase text-royal">{item.badge}</p>
                  )}
                </div>
                <p className="text-copy text-secondary sm:col-span-4">{item.text}</p>
              </Reveal>
            ))}
          </ol>
          <Reveal className="mt-10">
            <Link
              href={localizedPath(lang, '/engagement-models')}
              className="link-slide inline-flex min-h-[44px] items-center gap-2 text-copy font-medium text-royal"
            >
              {h.engagement.cta}
              <ArrowRight size={16} className="rtl:-scale-x-100" />
            </Link>
          </Reveal>
        </div>
      </section>

      <section className="bg-navy text-white">
        <div className="mx-auto grid max-w-shell gap-8 px-6 section-pad lg:grid-cols-12 lg:items-end">
          <h2 className="max-w-[18ch] text-h2 text-white lg:col-span-8">{h.ctaBand.title}</h2>
          <div className="lg:col-span-4">
            <p className="max-w-measure text-copy text-white/75">{h.ctaBand.text}</p>
            <Link
              href={contactHref}
              className="mt-8 inline-flex min-h-12 items-center gap-2 rounded-sm bg-white px-6 text-copy font-medium text-navy transition-colors duration-150 hover:bg-white/85"
            >
              {h.ctaBand.cta}
              <ArrowRight size={16} className="rtl:-scale-x-100" />
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
