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
      <PageHero index="01" eyebrow={d.hero.eyebrow} title={d.hero.title} intro={d.hero.intro} />

      {/* ── Flow diagram ─────────────────────────────────────────────── */}
      <section className="bg-paper">
        <div className="mx-auto max-w-shell px-6 section-pad">
          <SectionHeader index="02" eyebrow={d.flow.eyebrow} title={d.flow.title} />
          <div className="mt-14">
            <FlowDiagram nodes={d.flow.nodes} topNode={d.flow.topNode} />
          </div>
        </div>
      </section>

      {/* ── Benefits + the page's single image ───────────────────────── */}
      <section className="bg-mist">
        <div className="mx-auto grid max-w-shell gap-12 px-6 section-pad lg:grid-cols-12">
          <div className="lg:col-span-7">
            <SectionHeader index="03" eyebrow={d.benefits.eyebrow} title={d.benefits.title} />
            <div className="mt-12">
              <RowList items={d.benefits.items} />
            </div>
          </div>
          <Reveal delay={0.1} className="lg:col-span-5">
            <figure>
              <Image
                src="/images/centre.jpg"
                alt={d.imageAlt}
                width={800}
                height={600}
                className="duotone aspect-[4/3] w-full object-cover"
              />
              <figcaption className="mt-3 font-mono text-small uppercase text-secondary">
                {d.imageAlt}
              </figcaption>
            </figure>
          </Reveal>
        </div>
      </section>

      {/* ── Roadmap: three columns, hairlines only ───────────────────── */}
      <section className="bg-paper">
        <div className="mx-auto max-w-shell px-6 section-pad">
          <SectionHeader index="04" eyebrow={d.roadmap.eyebrow} title={d.roadmap.title} />
          <ol className="mt-14 grid gap-10 md:grid-cols-3">
            {d.roadmap.items.map((item, i) => (
              <Reveal key={item.title} delay={i * 0.07}>
                <li className="border-t-2 border-navy pt-6">
                  <p className="font-mono text-small uppercase text-royal">{item.period}</p>
                  <h3 className="mt-3 text-h3 text-navy">{item.title}</h3>
                  <p className="mt-3 max-w-measure text-copy text-secondary">{item.text}</p>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* ── Contracting: three numbered steps ────────────────────────── */}
      <section className="bg-mist">
        <div className="mx-auto max-w-shell px-6 section-pad">
          <SectionHeader index="05" eyebrow={d.contracting.eyebrow} title={d.contracting.title} />
          <ol className="mt-14 grid gap-10 md:grid-cols-3">
            {d.contracting.items.map((item, i) => (
              <Reveal key={item.title} delay={i * 0.07}>
                <li>
                  <p className="font-mono text-small text-royal">{String(i + 1).padStart(2, '0')}</p>
                  <h3 className="mt-3 text-h3 text-navy">{item.title}</h3>
                  <p className="mt-3 max-w-measure text-copy text-secondary">{item.text}</p>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>
    </>
  )
}
