import type { Metadata } from 'next'
import { getContent } from '@/lib/content'
import type { Locale } from '@/lib/i18n'
import { localizedPageMetadata } from '@/lib/metadata'
import { PageHero } from '@/components/PageHero'
import { Reveal } from '@/components/Reveal'

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params
  return localizedPageMetadata(lang, '/legal/legal-notice', (c) => ({
    title: c.legal.legalNotice.hero.title,
    description: c.legal.legalNotice.hero.intro,
  }))
}

export default async function LegalNoticePage({ params }: { params: Promise<{ lang: Locale }> }) {
  const { lang } = await params
  const c = getContent(lang)
  const p = c.legal.legalNotice

  return (
    <>
      <PageHero eyebrow={p.hero.eyebrow} title={p.hero.title} intro={p.hero.intro || undefined} />
      <section className="bg-paper">
        <div className="mx-auto max-w-3xl px-6 section-pad">
          {p.sections.map((section, i) => (
            <Reveal key={section.heading} delay={i * 0.04}>
              <article className="mb-14">
                <h2 className="text-h3 text-navy">{section.heading}</h2>
                <div className="mt-4 space-y-5">
                  {section.paragraphs.map((para, j) => (
                    <p key={j} className="max-w-measure text-copy text-ink">
                      {para}
                    </p>
                  ))}
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  )
}
