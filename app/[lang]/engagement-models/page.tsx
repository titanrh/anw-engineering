import type { Metadata } from 'next'
import { getContent } from '@/lib/content'
import { localizedPath, type Locale } from '@/lib/i18n'
import { localizedPageMetadata } from '@/lib/metadata'
import { PageHero } from '@/components/PageHero'
import { Reveal } from '@/components/Reveal'
import { Section } from '@/components/ui/Section'
import { ButtonLink } from '@/components/ui/ButtonLink'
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
      <PageHero eyebrow={m.hero.eyebrow} title={m.hero.title} intro={m.hero.intro} />

      <Section tone="light" sheet>
        <ul className="space-y-5">
          {m.models.map((model, i) => (
            <Reveal as="li" key={model.title} delay={i * 0.06}>
              <article
                data-spotlight=""
                className={cn(
                  'panel grid gap-6 p-8 sm:p-10 lg:grid-cols-12 lg:gap-10',
                  model.featured && 'border-accent/40 shadow-[0_30px_80px_-40px_rgba(26,58,138,0.55)]'
                )}
              >
                {model.featured && (
                  <span aria-hidden className="absolute inset-x-10 top-0 h-[2px] rounded-full bg-gradient-to-r from-gold via-glow to-ion" />
                )}
                <div className="lg:col-span-5">
                  {'badge' in model && model.badge && (
                    <p className="mb-5 inline-flex rounded-full bg-gold/15 px-3 py-1 text-micro text-gold-ink">{model.badge}</p>
                  )}
                  <h2 className="font-display wide text-h3 text-fg">{model.title}</h2>
                  <p className="mt-3 text-small font-medium text-accent">{model.bestFor}</p>
                </div>
                <div className="lg:col-span-7">
                  <p className="max-w-measure text-copy text-fg-body">{model.text}</p>
                  {model.featured && (
                    <ButtonLink href={localizedPath(lang, '/engagement-models/dedicated-centre')} size="sm" className="mt-7">
                      {model.title}
                    </ButtonLink>
                  )}
                </div>
              </article>
            </Reveal>
          ))}
        </ul>

        <Reveal className="mt-14 max-w-measure">
          <p className="border-s-2 border-accent ps-6 text-copy text-fg-muted">{m.note}</p>
        </Reveal>
      </Section>
    </>
  )
}
