import type { Metadata } from 'next'
import { Check } from 'lucide-react'
import { getContent } from '@/lib/content'
import type { Locale } from '@/lib/i18n'
import { localizedPageMetadata } from '@/lib/metadata'
import { PageHero } from '@/components/PageHero'
import { SectionHeader } from '@/components/SectionHeader'
import { Reveal } from '@/components/Reveal'

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params
  return localizedPageMetadata(lang, '/expertise', (c) => ({ title: c.expertise.hero.title, description: c.expertise.hero.intro }))
}

export default async function ExpertisePage({ params }: { params: Promise<{ lang: Locale }> }) {
  const { lang } = await params
  const c = getContent(lang)
  const e = c.expertise

  return (
    <>
      <PageHero index="01" eyebrow={e.hero.eyebrow} title={e.hero.title} intro={e.hero.intro} />

      {/* ── Three expertise areas: alternating editorial splits ──────── */}
      <section className="bg-paper">
        <div className="mx-auto max-w-shell px-6 section-pad">
          {e.sections.map((section, i) => (
            <Reveal key={section.title}>
              <article
                className={`grid gap-10 border-t hairline py-14 first:border-t-0 first:pt-0 lg:grid-cols-12 ${
                  i % 2 ? 'lg:[&>*:first-child]:order-2' : ''
                }`}
              >
                <div className="lg:col-span-6">
                  <p className="font-mono text-small text-royal">{String(i + 1).padStart(2, '0')}</p>
                  <h2 className="mt-4 text-h2 text-navy">{section.title}</h2>
                  <p className="mt-5 max-w-measure text-copy text-secondary">{section.text}</p>
                </div>
                <ul className="space-y-4 self-center lg:col-span-5 lg:col-start-8">
                  {section.points.map((point) => (
                    <li key={point} className="flex items-baseline gap-3 text-copy text-ink">
                      <Check size={16} className="shrink-0 translate-y-[2px] text-royal" aria-hidden />
                      {point}
                    </li>
                  ))}
                </ul>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ── Tools and methods: quiet mono grid ───────────────────────── */}
      <section className="bg-mist">
        <div className="mx-auto max-w-shell px-6 section-pad">
          <SectionHeader index="02" eyebrow={e.tools.eyebrow} title={e.tools.title} />
          <Reveal className="mt-12">
            <p className="font-mono text-copy leading-loose text-navy">
              {e.tools.items.join(' / ')}
            </p>
          </Reveal>
        </div>
      </section>
    </>
  )
}
