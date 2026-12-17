import type { Metadata } from 'next'
import { getContent } from '@/lib/content'
import type { Locale } from '@/lib/i18n'
import { localizedPageMetadata } from '@/lib/metadata'
import { PageHero } from '@/components/PageHero'
import { Reveal } from '@/components/Reveal'
import { Section } from '@/components/ui/Section'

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
      <Section tone="light" sheet narrow>
        {p.sections.map((section, i) => (
          <Reveal key={section.heading} delay={Math.min(i, 3) * 0.04}>
            <article className="border-b border-line py-10 first:pt-0 last:border-b-0">
              <h2 className="font-display wide text-h3 text-fg">{section.heading}</h2>
              <div className="mt-5 space-y-5">
                {section.paragraphs.map((para, j) => (
                  <p key={j} className="max-w-measure text-copy text-fg-body">
                    {para}
                  </p>
                ))}
              </div>
            </article>
          </Reveal>
        ))}
      </Section>
    </>
  )
}
