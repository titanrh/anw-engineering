import type { Metadata } from 'next'
import { getContent } from '@/lib/content'
import { localizedPath, type Locale } from '@/lib/i18n'
import { localizedPageMetadata } from '@/lib/metadata'
import { PageHero } from '@/components/PageHero'
import { SectionHeader } from '@/components/SectionHeader'
import { DataTable } from '@/components/DataTable'
import { Reveal } from '@/components/Reveal'
import { StepRail } from '@/components/StepRail'
import { Section } from '@/components/ui/Section'
import { ButtonLink } from '@/components/ui/ButtonLink'

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params
  return localizedPageMetadata(lang, '/catalogue', (c) => ({ title: c.catalogue.hero.title, description: c.catalogue.hero.intro }))
}

export default async function CataloguePage({ params }: { params: Promise<{ lang: Locale }> }) {
  const { lang } = await params
  const c = getContent(lang)
  const cat = c.catalogue

  return (
    <>
      <PageHero eyebrow={cat.hero.eyebrow} title={cat.hero.title} intro={cat.hero.intro} />

      {/* ── Identify > classify and price > put into use ─────────────── */}
      <Section tone="light" sheet>
        <SectionHeader eyebrow={cat.steps.eyebrow} title={cat.steps.title} />
        <StepRail items={cat.steps.items} className="mt-16" />
      </Section>

      {/* ── Example lines + request ──────────────────────────────────── */}
      <Section tone="mist" sheet>
        <SectionHeader eyebrow={cat.examples.eyebrow} title={cat.examples.title} />
        <div className="mt-12">
          <DataTable columns={cat.examples.columns} rows={cat.examples.rows} caption={cat.examples.title} />
        </div>
        <Reveal className="mt-12 flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <p className="max-w-measure border-s-2 border-accent ps-6 text-copy text-fg-muted">{cat.note}</p>
          <ButtonLink href={`${localizedPath(lang, '/contact')}?type=catalogue`} className="shrink-0 self-start lg:self-auto">
            {cat.cta}
          </ButtonLink>
        </Reveal>
      </Section>
    </>
  )
}
