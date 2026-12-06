import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { getContent } from '@/lib/content'
import { localizedPath, type Locale } from '@/lib/i18n'
import { localizedPageMetadata } from '@/lib/metadata'
import { PageHero } from '@/components/PageHero'
import { SectionHeader } from '@/components/SectionHeader'
import { DataTable } from '@/components/DataTable'
import { Reveal } from '@/components/Reveal'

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
      <PageHero index="01" eyebrow={cat.hero.eyebrow} title={cat.hero.title} intro={cat.hero.intro} />

      {/* ── Identify > classify and price > put into use ─────────────── */}
      <section className="bg-paper">
        <div className="mx-auto max-w-shell px-6 section-pad">
          <SectionHeader index="02" eyebrow={cat.steps.eyebrow} title={cat.steps.title} />
          <ol className="mt-14 grid gap-10 md:grid-cols-3">
            {cat.steps.items.map((item, i) => (
              <Reveal key={item.title} delay={i * 0.06}>
                <li className="border-t-2 border-navy pt-6">
                  <p className="font-mono text-small text-royal">{String(i + 1).padStart(2, '0')}</p>
                  <h3 className="mt-3 text-h3 text-navy">{item.title}</h3>
                  <p className="mt-3 max-w-measure text-copy text-secondary">{item.text}</p>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* ── Example lines + request ──────────────────────────────────── */}
      <section className="bg-mist">
        <div className="mx-auto max-w-shell px-6 section-pad">
          <SectionHeader index="03" eyebrow={cat.examples.eyebrow} title={cat.examples.title} />
          <div className="mt-12">
            <DataTable columns={cat.examples.columns} rows={cat.examples.rows} caption={cat.examples.title} />
          </div>
          <Reveal className="mt-12 flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
            <p className="max-w-measure border-s-2 border-royal ps-6 text-copy text-secondary">{cat.note}</p>
            <Link
              href={`${localizedPath(lang, '/contact')}?type=catalogue`}
              className="inline-flex h-12 shrink-0 items-center gap-2 rounded-sm bg-navy px-8 text-copy font-medium text-white transition-colors duration-150 hover:bg-royal"
            >
              {cat.cta}
              <ArrowRight size={16} className="rtl:-scale-x-100" />
            </Link>
          </Reveal>
        </div>
      </section>
    </>
  )
}
