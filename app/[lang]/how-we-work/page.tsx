import type { Metadata } from 'next'
import { getContent } from '@/lib/content'
import { nuclearContent } from '@/content/nuclear'
import type { Locale } from '@/lib/i18n'
import { localizedPageMetadata } from '@/lib/metadata'
import { PageHero } from '@/components/PageHero'
import { TimelineInteractive } from '@/components/Timeline'
import { Reveal } from '@/components/Reveal'
import { Section } from '@/components/ui/Section'

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params
  return localizedPageMetadata(lang, '/how-we-work', (c) => ({ title: c.howWeWork.hero.title, description: c.howWeWork.hero.intro }))
}

export default async function HowWeWorkPage({ params }: { params: Promise<{ lang: Locale }> }) {
  const { lang } = await params
  const c = getContent(lang)
  const w = c.howWeWork
  const additions = nuclearContent[lang].howWeWorkAdditions
  const stages = w.stages.map((stage, i) => ({
    ...stage,
    ...(additions[i] ?? {}),
  }))

  return (
    <>
      <PageHero eyebrow={w.hero.eyebrow} title={w.hero.title} intro={w.hero.intro} />

      <Section tone="abyss" sheet glow grid>
        <TimelineInteractive steps={stages} labels={w.labels} />
        <Reveal className="mt-20 max-w-measure">
          <p className="border-s-2 border-gold/70 ps-6 text-copy text-fg-muted">{w.footnote}</p>
        </Reveal>
      </Section>
    </>
  )
}
