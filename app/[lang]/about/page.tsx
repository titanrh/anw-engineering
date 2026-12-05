import Image from 'next/image'
import { getContent } from '@/lib/content'
import type { Locale } from '@/lib/i18n'
import { PageHero } from '@/components/PageHero'
import { SectionHeader } from '@/components/SectionHeader'
import { RowList } from '@/components/RowList'
import { Reveal } from '@/components/Reveal'

export default async function AboutPage({ params }: { params: Promise<{ lang: Locale }> }) {
  const { lang } = await params
  const c = getContent(lang)
  const a = c.about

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
            {a.story.paragraphs.map((p, i) => (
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
              <blockquote className="border-s-2 border-royal ps-6">
                <p className="max-w-measure text-h3 font-normal leading-snug text-navy">{a.founder.quote}</p>
              </blockquote>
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
