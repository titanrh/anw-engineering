import type { Metadata } from 'next'
import Image from 'next/image'
import { getContent } from '@/lib/content'
import type { Locale } from '@/lib/i18n'
import { localizedPageMetadata } from '@/lib/metadata'
import { PageHero } from '@/components/PageHero'
import { SectionHeader } from '@/components/SectionHeader'
import { FlowDiagram } from '@/components/FlowDiagram'
import { RowList } from '@/components/RowList'
import { Reveal } from '@/components/Reveal'
import { Section } from '@/components/ui/Section'
import { StepRail } from '@/components/StepRail'

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params
  return localizedPageMetadata(lang, '/engagement-models/dedicated-centre', (c) => ({ title: c.dedicatedCentre.hero.title, description: c.dedicatedCentre.hero.intro }))
}

export default async function DedicatedCentrePage({ params }: { params: Promise<{ lang: Locale }> }) {
  const { lang } = await params
  const c = getContent(lang)
  const d = c.dedicatedCentre

  return (
    <>
      <PageHero eyebrow={d.hero.eyebrow} title={d.hero.title} intro={d.hero.intro} />

      {/* ── Flow diagram ─────────────────────────────────────────────── */}
      <Section tone="abyss" sheet grid glow>
        <SectionHeader eyebrow={d.flow.eyebrow} title={d.flow.title} />
        <div className="mt-16">
          <FlowDiagram nodes={d.flow.nodes} topNode={d.flow.topNode} />
        </div>
      </Section>

      {/* ── Benefits + the page's single image ───────────────────────── */}
      <Section tone="light" sheet>
        <div className="grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <SectionHeader eyebrow={d.benefits.eyebrow} title={d.benefits.title} />
            <div className="mt-12">
              <RowList items={d.benefits.items} />
            </div>
          </div>
          <Reveal delay={0.1} variant="clip" className="lg:col-span-5">
            <figure className="lg:sticky lg:top-32">
              <div className="overflow-hidden rounded-panel">
                <Image
                  src="/images/centre.jpg"
                  alt={d.imageAlt}
                  width={800}
                  height={600}
                  className="duotone aspect-[4/3] w-full object-cover transition-transform duration-[1.2s] ease-out hover:scale-105"
                />
              </div>
              <figcaption className="mt-3 text-small text-fg-muted">{d.imageAlt}</figcaption>
            </figure>
          </Reveal>
        </div>
      </Section>

      {/* ── Roadmap: a phased sequence along a rail ──────────────────── */}
      <Section tone="dark" sheet grid>
        <SectionHeader eyebrow={d.roadmap.eyebrow} title={d.roadmap.title} />
        <StepRail items={d.roadmap.items} className="mt-16" />
      </Section>

      {/* ── Contracting: three steps ─────────────────────────────────── */}
      <Section tone="mist" sheet>
        <SectionHeader eyebrow={d.contracting.eyebrow} title={d.contracting.title} />
        <ol className="mt-14 grid gap-5 md:grid-cols-3">
          {d.contracting.items.map((item, i) => (
            <Reveal as="li" key={item.title} delay={i * 0.1} className="h-full">
              <article data-spotlight="" className="panel h-full p-8">
                <span className="font-display wider text-[3.5rem] font-semibold leading-none text-outline">{i + 1}</span>
                <h3 className="mt-6 font-display wide text-h3 text-fg">{item.title}</h3>
                <p className="mt-3 max-w-measure text-copy text-fg-body">{item.text}</p>
              </article>
            </Reveal>
          ))}
        </ol>
      </Section>
    </>
  )
}
