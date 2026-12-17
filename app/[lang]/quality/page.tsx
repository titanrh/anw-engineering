import type { Metadata } from 'next'
import { getContent } from '@/lib/content'
import { nuclearContent } from '@/content/nuclear'
import type { Locale } from '@/lib/i18n'
import { localizedPageMetadata } from '@/lib/metadata'
import { PageHero } from '@/components/PageHero'
import { SectionHeader } from '@/components/SectionHeader'
import { RowList } from '@/components/RowList'
import { DataTable } from '@/components/DataTable'
import { Reveal } from '@/components/Reveal'
import { KineticText } from '@/components/KineticText'
import { StepRail } from '@/components/StepRail'
import { Section } from '@/components/ui/Section'

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params
  return localizedPageMetadata(lang, '/quality', (c) => ({ title: c.quality.hero.title, description: c.quality.hero.intro }))
}

export default async function QualityPage({ params }: { params: Promise<{ lang: Locale }> }) {
  const { lang } = await params
  const c = getContent(lang)
  const q = c.quality
  const n = nuclearContent[lang]

  return (
    <>
      <PageHero eyebrow={q.hero.eyebrow} title={q.hero.title} intro={q.hero.intro} />

      <Section tone="abyss" sheet glow>
        <div className="grid gap-10 lg:grid-cols-12">
          <KineticText as="h2" text={n.qualityNuclear.title} className="font-display wide text-h2 text-fg lg:col-span-5" />
          <div className="space-y-5 lg:col-span-7">
            <Reveal>
              <p className="max-w-measure text-lead text-fg">{n.qualityNuclear.p1}</p>
            </Reveal>
            <Reveal delay={0.06}>
              <p className="max-w-measure text-copy text-fg-body">{n.qualityNuclear.p2}</p>
            </Reveal>
            <Reveal delay={0.12} className="panel p-6 sm:p-8">
              <p className="max-w-measure text-copy text-fg-muted">
                <strong className="font-semibold text-fg">{n.qualityNuclear.p3Label}</strong> {n.qualityNuclear.p3Body}
              </p>
            </Reveal>
          </div>
        </div>
      </Section>

      {/* ── Work order process: a four-step sequence ─────────────────── */}
      <Section tone="light" sheet>
        <SectionHeader eyebrow={q.process.eyebrow} title={q.process.title} />
        <StepRail items={q.process.steps} className="mt-16" />
      </Section>

      {/* ── Integrated management system ─────────────────────────────── */}
      <Section tone="dark" sheet grid>
        <SectionHeader eyebrow={q.ims.eyebrow} title={q.ims.title} />
        <div className="mt-14">
          <RowList items={q.ims.items} />
        </div>
      </Section>

      {/* ── Governance table ─────────────────────────────────────────── */}
      <Section tone="mist" sheet>
        <SectionHeader eyebrow={q.governance.eyebrow} title={q.governance.title} />
        <div className="mt-12">
          <DataTable columns={q.governance.columns} rows={q.governance.rows} caption={q.governance.title} />
        </div>
      </Section>
    </>
  )
}
