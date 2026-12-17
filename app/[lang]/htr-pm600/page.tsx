import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getContent } from '@/lib/content'
import { localizedPath, type Locale } from '@/lib/i18n'
import { localizedPageMetadata } from '@/lib/metadata'
import { featureFlags } from '@/lib/site'
import { PageHero } from '@/components/PageHero'
import { SectionHeader } from '@/components/SectionHeader'
import { Reveal } from '@/components/Reveal'
import { RowList } from '@/components/RowList'
import { StepRail } from '@/components/StepRail'
import { Section } from '@/components/ui/Section'
import { ButtonLink } from '@/components/ui/ButtonLink'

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
      <PageHero eyebrow={h.hero.eyebrow} title={h.hero.title} intro={h.hero.intro} />

      <Section tone="abyss" sheet glow>
        <Reveal>
          <p className="max-w-measure rounded-2xl border border-gold/40 bg-gold/10 px-6 py-4 text-small font-medium text-fg">
            {h.disclaimer}
          </p>
        </Reveal>

        {/* ── Concept overview: three figures ──────────────────────── */}
        <div className="mt-20">
          <SectionHeader eyebrow={h.overview.eyebrow} title={h.overview.title} />
          <p className="mt-8 max-w-measure text-copy text-fg-muted">{h.overview.intro}</p>
          <div className="mt-12 grid gap-12 border-t border-line pt-12 sm:grid-cols-3">
            {h.overview.items.map((item, i) => (
              <Reveal key={item.label} delay={i * 0.08}>
                <p className="font-display wider text-display font-semibold leading-none text-cherenkov">{item.value}</p>
                <p className="mt-4 max-w-[32ch] text-small text-fg-muted">{item.label}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </Section>

      {/* ── Planning timeline ────────────────────────────────────────── */}
      <Section tone="light" sheet>
        <SectionHeader eyebrow={h.timeline.eyebrow} title={h.timeline.title} />
        <StepRail items={h.timeline.items} className="mt-16" />
      </Section>

      {/* ── Governance split + conditions ────────────────────────────── */}
      <Section tone="dark" sheet grid>
        <SectionHeader eyebrow={h.governance.eyebrow} title={h.governance.title} />
        <div className="mt-12">
          <RowList items={h.governance.items} />
        </div>

        <SectionHeader eyebrow={h.conditions.eyebrow} title={h.conditions.title} className="mt-28" />
        <ul className="mt-10 border-t border-line">
          {h.conditions.items.map((condition) => (
            <li key={condition} className="border-b border-line py-5 text-copy text-fg-body">
              {condition}
            </li>
          ))}
        </ul>

        <Reveal className="mt-16">
          <ButtonLink href={localizedPath(lang, '/contact')}>{h.ctaBand.cta}</ButtonLink>
        </Reveal>
      </Section>
    </>
  )
}
