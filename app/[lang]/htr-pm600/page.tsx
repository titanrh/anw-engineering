import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { notFound } from 'next/navigation'
import { getContent } from '@/lib/content'
import { localizedPath, type Locale } from '@/lib/i18n'
import { localizedPageMetadata } from '@/lib/metadata'
import { featureFlags } from '@/lib/site'
import { PageHero } from '@/components/PageHero'
import { SectionHeader } from '@/components/SectionHeader'
import { Reveal } from '@/components/Reveal'

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  if (!featureFlags.showHtrPage) return { robots: { index: false, follow: false } }
  const { lang } = await params
  return localizedPageMetadata(lang, '/htr-pm600', (c) => ({ title: c.htr.hero.title, description: c.htr.hero.intro }))
}

/**
 * Featured initiative: HTR-PM600 for Morocco.
 * Behind the `showHtrPage` feature flag (lib/site.ts) — OFF by default.
 * Everything here is labelled preliminary / illustrative / under study.
 * Restricted investor, financing and negotiation material is excluded from
 * public copy. The page remains unavailable unless explicitly enabled.
 */
export default async function HtrPage({ params }: { params: Promise<{ lang: Locale }> }) {
  if (!featureFlags.showHtrPage) notFound()

  const { lang } = await params
  const c = getContent(lang)
  const h = c.htr

  return (
    <>
      <PageHero index="01" eyebrow={h.hero.eyebrow} title={h.hero.title} intro={h.hero.intro} />

      <section className="bg-paper">
        <div className="mx-auto max-w-shell px-6 section-pad">
          <Reveal>
            <p className="max-w-measure border-s-2 border-royal ps-6 font-mono text-small uppercase text-navy">
              {h.disclaimer}
            </p>
          </Reveal>

          {/* ── Concept overview: three figures, hairline above ──────── */}
          <div className="mt-16">
            <SectionHeader index="02" eyebrow={h.overview.eyebrow} title={h.overview.title} />
            <p className="mt-8 max-w-measure text-copy text-secondary">{h.overview.intro}</p>
            <div className="mt-12 grid gap-12 border-t hairline pt-12 sm:grid-cols-3">
              {h.overview.items.map((item, i) => (
                <Reveal key={item.label} delay={i * 0.08}>
                  <div>
                    <p className="text-display font-normal leading-none tracking-tight text-navy sm:text-display">
                      {item.value}
                    </p>
                    <p className="mt-4 max-w-[32ch] font-mono text-small uppercase text-secondary">{item.label}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>

          {/* ── Planning timeline ────────────────────────────────────── */}
          <div className="mt-24">
            <SectionHeader index="03" eyebrow={h.timeline.eyebrow} title={h.timeline.title} />
            <ol className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
              {h.timeline.items.map((item, i) => (
                <Reveal key={item.title} delay={i * 0.06}>
                  <li className="border-t-2 border-navy pt-6">
                    <p className="font-mono text-small uppercase text-royal">{item.period}</p>
                    <h3 className="mt-3 text-h3 text-navy">{item.title}</h3>
                    <p className="mt-3 text-copy text-secondary">{item.text}</p>
                  </li>
                </Reveal>
              ))}
            </ol>
          </div>

          {/* ── Governance split ─────────────────────────────────────── */}
          <div className="mt-24">
            <SectionHeader index="04" eyebrow={h.governance.eyebrow} title={h.governance.title} />
            <ol className="mt-12 border-t hairline">
              {h.governance.items.map((item, i) => (
                <Reveal key={item.title} delay={i * 0.05}>
                  <li className="grid gap-2 border-b hairline py-7 sm:grid-cols-12 sm:gap-6">
                    <span className="font-mono text-small text-royal sm:col-span-1">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <h3 className="text-h3 sm:col-span-4">{item.title}</h3>
                    <p className="text-copy text-secondary sm:col-span-7">{item.text}</p>
                  </li>
                </Reveal>
              ))}
            </ol>
          </div>

          <div className="mt-24">
            <SectionHeader index="05" eyebrow={h.conditions.eyebrow} title={h.conditions.title} />
            <ul className="mt-10 border-t hairline">
              {h.conditions.items.map((condition) => (
                <li key={condition} className="border-b hairline py-5 text-copy text-secondary">
                  {condition}
                </li>
              ))}
            </ul>
          </div>

          <Reveal className="mt-16">
            <Link
              href={localizedPath(lang, '/contact')}
              className="inline-flex h-12 items-center gap-2 rounded-sm bg-navy px-8 text-copy font-medium text-white transition-colors duration-150 hover:bg-royal"
            >
              {h.ctaBand.cta}
              <ArrowRight size={16} className="rtl:-scale-x-100" />
            </Link>
          </Reveal>
        </div>
      </section>
    </>
  )
}
