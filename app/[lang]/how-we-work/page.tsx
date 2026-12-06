import type { Metadata } from 'next'
import { getContent } from '@/lib/content'
import { frNuclearContent } from '@/content/fr-nuclear'
import type { Locale } from '@/lib/i18n'
import { localizedPageMetadata } from '@/lib/metadata'
import { PageHero } from '@/components/PageHero'
import { TimelineInteractive } from '@/components/Timeline'
import { Reveal } from '@/components/Reveal'

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params
  return localizedPageMetadata(lang, '/how-we-work', (c) => ({ title: c.howWeWork.hero.title, description: c.howWeWork.hero.intro }))
}

export default async function HowWeWorkPage({ params }: { params: Promise<{ lang: Locale }> }) {
  const { lang } = await params
  const c = getContent(lang)
  const w = c.howWeWork
  const stages =
    lang === 'fr'
      ? w.stages.map((stage, i) => ({
          ...stage,
          ...(frNuclearContent.howWeWorkAdditions[i] ?? {}),
        }))
      : w.stages

  return (
    <>
      <PageHero index="01" eyebrow={w.hero.eyebrow} title={w.hero.title} intro={w.hero.intro} />

      <section className="bg-paper">
        <div className="mx-auto max-w-shell px-6 section-pad">
          <TimelineInteractive steps={stages} labels={w.labels} />
          <Reveal className="mt-16 max-w-measure">
            <p className="border-s-2 border-royal ps-6 text-copy text-secondary">{w.footnote}</p>
          </Reveal>
        </div>
      </section>
    </>
  )
}
