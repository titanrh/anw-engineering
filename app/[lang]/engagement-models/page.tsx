import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { getContent } from '@/lib/content'
import { localizedPath, type Locale } from '@/lib/i18n'
import { localizedPageMetadata } from '@/lib/metadata'
import { PageHero } from '@/components/PageHero'
import { Reveal } from '@/components/Reveal'
import { cn } from '@/lib/utils'

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params
  return localizedPageMetadata(lang, '/engagement-models', (c) => ({ title: c.engagement.hero.title, description: c.engagement.hero.intro }))
}

export default async function EngagementModelsPage({ params }: { params: Promise<{ lang: Locale }> }) {
  const { lang } = await params
  const c = getContent(lang)
  const m = c.engagement

  return (
    <>
      <PageHero index="01" eyebrow={m.hero.eyebrow} title={m.hero.title} intro={m.hero.intro} />

      <section className="bg-paper">
        <div className="mx-auto max-w-shell px-6 section-pad">
          <ol className="border-t hairline">
            {m.models.map((model, i) => (
              <Reveal key={model.title} delay={i * 0.05}>
                <li
                  className={cn(
                    'group grid gap-3 border-b hairline py-10 transition-transform duration-150 hover:translate-x-1 rtl:hover:-translate-x-1 sm:grid-cols-12 sm:gap-6',
                    model.featured && 'border-s-2 border-s-royal ps-6 sm:ps-8'
                  )}
                >
                  <span className="font-mono text-small text-royal sm:col-span-1">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <div className="sm:col-span-6">
                    <h2 className="text-h3 text-navy">{model.title}</h2>
                    {'badge' in model && model.badge && (
                      <p className="mt-2 font-mono text-small uppercase text-royal">{model.badge}</p>
                    )}
                    <p className="mt-3 font-mono text-small uppercase text-secondary">{model.bestFor}</p>
                  </div>
                  <div className="sm:col-span-5">
                    <p className="max-w-measure text-copy text-secondary">{model.text}</p>
                    {model.featured && (
                      <Link
                        href={localizedPath(lang, '/engagement-models/dedicated-centre')}
                        className="link-slide mt-5 inline-flex min-h-[44px] items-center gap-2 text-copy font-medium text-royal"
                      >
                        {model.title}
                        <ArrowRight size={16} className="rtl:-scale-x-100" />
                      </Link>
                    )}
                  </div>
                </li>
              </Reveal>
            ))}
          </ol>

          <Reveal className="mt-12 max-w-measure">
            <p className="border-s-2 border-royal ps-6 text-copy text-secondary">{m.note}</p>
          </Reveal>
        </div>
      </section>
    </>
  )
}
