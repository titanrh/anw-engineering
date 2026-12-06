import type { Metadata } from 'next'
import { getContent } from '@/lib/content'
import type { Locale } from '@/lib/i18n'
import { localizedPageMetadata } from '@/lib/metadata'
import { PageHero } from '@/components/PageHero'
import { SectionHeader } from '@/components/SectionHeader'
import { RowList } from '@/components/RowList'
import { DataTable } from '@/components/DataTable'
import { Reveal } from '@/components/Reveal'

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params
  return localizedPageMetadata(lang, '/quality', (c) => ({ title: c.quality.hero.title, description: c.quality.hero.intro }))
}

export default async function QualityPage({ params }: { params: Promise<{ lang: Locale }> }) {
  const { lang } = await params
  const c = getContent(lang)
  const q = c.quality

  return (
    <>
      <PageHero index="01" eyebrow={q.hero.eyebrow} title={q.hero.title} intro={q.hero.intro} />

      {/* ── Work order process: four numbered steps ──────────────────── */}
      <section className="bg-paper">
        <div className="mx-auto max-w-shell px-6 section-pad">
          <SectionHeader index="02" eyebrow={q.process.eyebrow} title={q.process.title} />
          <ol className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {q.process.steps.map((step, i) => (
              <Reveal key={step.title} delay={i * 0.06}>
                <li className="border-t-2 border-navy pt-6">
                  <p className="font-mono text-small text-royal">{String(i + 1).padStart(2, '0')}</p>
                  <h3 className="mt-3 text-h3 text-navy">{step.title}</h3>
                  <p className="mt-3 text-copy text-secondary">{step.text}</p>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* ── Integrated management system ─────────────────────────────── */}
      <section className="bg-mist">
        <div className="mx-auto max-w-shell px-6 section-pad">
          <SectionHeader index="03" eyebrow={q.ims.eyebrow} title={q.ims.title} />
          <div className="mt-14">
            <RowList items={q.ims.items} />
          </div>
        </div>
      </section>

      {/* ── Governance table ─────────────────────────────────────────── */}
      <section className="bg-paper">
        <div className="mx-auto max-w-shell px-6 section-pad">
          <SectionHeader index="04" eyebrow={q.governance.eyebrow} title={q.governance.title} />
          <div className="mt-12">
            <DataTable columns={q.governance.columns} rows={q.governance.rows} caption={q.governance.title} />
          </div>
        </div>
      </section>
    </>
  )
}
