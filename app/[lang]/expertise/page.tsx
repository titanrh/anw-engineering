import type { Metadata } from 'next'
import { Fragment } from 'react'
import { Check } from 'lucide-react'
import { getContent } from '@/lib/content'
import { NEWS_URLS } from '@/content/news'
import { nuclearContent } from '@/content/nuclear'
import type { Locale } from '@/lib/i18n'
import { localizedPageMetadata } from '@/lib/metadata'
import { ExternalLink } from '@/components/ExternalLink'
import { PageHero } from '@/components/PageHero'
import { SectionHeader } from '@/components/SectionHeader'
import { Reveal } from '@/components/Reveal'
import { KineticText } from '@/components/KineticText'
import { Marquee } from '@/components/Marquee'
import { Section } from '@/components/ui/Section'

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params
  return localizedPageMetadata(lang, '/expertise', (c) => ({ title: c.expertise.hero.title, description: c.expertise.hero.intro }))
}

export default async function ExpertisePage({ params }: { params: Promise<{ lang: Locale }> }) {
  const { lang } = await params
  const c = getContent(lang)
  const e = c.expertise
  const n = nuclearContent[lang]
  const entries = n.expertiseEntries
  const and = lang === 'fr' ? 'et' : lang === 'ar' ? 'و' : 'and'

  return (
    <>
      <PageHero eyebrow={e.hero.eyebrow} title={e.hero.title} intro={e.hero.intro} />

      {/* ── Expertise areas: title holds on the left while the detail scrolls ── */}
      <Section tone="light" sheet>
        <div className="space-y-24 lg:space-y-32">
          {entries.map((entry) => (
            <article key={entry.title} className="grid gap-8 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <div className="lg:sticky lg:top-32">
                  <span aria-hidden className="block h-px w-16 bg-gradient-to-r from-accent to-transparent rtl:bg-gradient-to-l" />
                  <KineticText as="h2" text={entry.title} className="mt-6 font-display wide text-h2 text-fg" />
                </div>
              </div>
              <div className="space-y-5 lg:col-span-7">
                <Reveal>
                  <p className="max-w-measure text-lead text-fg">{entry.paragraph}</p>
                </Reveal>
                <Reveal delay={0.06}>
                  <p className="max-w-measure text-copy text-fg-body">
                    <strong className="font-semibold text-fg">{entry.deliverablesLabel}</strong> {entry.deliverablesText}
                  </p>
                </Reveal>
                {entry.criticalityLabel && entry.criticalityText && (
                  <Reveal delay={0.1}>
                    <p className="max-w-measure text-copy text-fg-body">
                      <strong className="font-semibold text-fg">{entry.criticalityLabel}</strong> {entry.criticalityText}
                    </p>
                  </Reveal>
                )}
                {entry.safetyLinksLabel && entry.safetyLinks && (
                  <Reveal delay={0.12}>
                    <p className="max-w-measure text-copy text-fg-body">
                      <strong className="font-semibold text-fg">{entry.safetyLinksLabel}</strong>{' '}
                      <ExternalLink href={NEWS_URLS[entry.safetyLinks[0].urlKey]} lang={entry.safetyLinks[0].lang} newTabLabel={n.ui.externalLinkNewTab}>
                        {entry.safetyLinks[0].label}
                      </ExternalLink>{' '}
                      {and}{' '}
                      <ExternalLink href={NEWS_URLS[entry.safetyLinks[1].urlKey]} lang={entry.safetyLinks[1].lang} newTabLabel={n.ui.externalLinkNewTab}>
                        {entry.safetyLinks[1].label}
                      </ExternalLink>
                    </p>
                  </Reveal>
                )}
                {entry.callout && (
                  <Reveal delay={0.14} variant="scale">
                    <aside data-spotlight="" className="panel mt-4 max-w-measure overflow-hidden p-7 sm:p-9">
                      <span aria-hidden className="absolute inset-y-6 start-0 w-[3px] rounded-full bg-gradient-to-b from-gold via-glow to-ion" />
                      <h3 className="font-display wide text-h3 text-fg">{entry.callout.title}</h3>
                      <p className="mt-3 text-copy text-fg-body">{entry.callout.text}</p>
                      <p className="mt-4 text-copy text-fg-body">
                        <strong className="font-semibold text-fg">{entry.callout.linksLabel}</strong>{' '}
                        {entry.callout.links.map((link, linkIdx) => (
                          <Fragment key={link.label}>
                            {linkIdx > 0 && (linkIdx === entry.callout!.links.length - 1 ? ` ${and} ` : ', ')}
                            <ExternalLink href={NEWS_URLS[link.urlKey]} lang={link.lang} newTabLabel={n.ui.externalLinkNewTab}>
                              {link.label}
                            </ExternalLink>
                          </Fragment>
                        ))}
                      </p>
                    </aside>
                  </Reveal>
                )}
              </div>
            </article>
          ))}
        </div>
      </Section>

      {/* ── Further areas: glowing panels with what each covers ─────── */}
      <Section tone="abyss" sheet glow>
        <ul className="grid gap-5 lg:grid-cols-2">
          {e.sections.map((section, i) => (
            <Reveal as="li" key={section.title} delay={(i % 2) * 0.1} className="h-full">
              <article data-spotlight="" className="panel flex h-full flex-col p-8 lg:p-10">
                <h2 className="font-display wide text-h3 text-fg">{section.title}</h2>
                <p className="mt-4 max-w-measure text-copy text-fg-muted">{section.text}</p>
                <ul className="mt-8 space-y-3 border-t border-line pt-7">
                  {section.points.map((point) => (
                    <li key={point} className="flex items-baseline gap-3 text-copy text-fg-body">
                      <Check size={16} className="shrink-0 translate-y-[2px] text-ion" aria-hidden />
                      {point}
                    </li>
                  ))}
                </ul>
              </article>
            </Reveal>
          ))}
        </ul>
      </Section>

      {/* ── Tools and methods ────────────────────────────────────────── */}
      <Section tone="dark" sheet grid>
        <SectionHeader eyebrow={e.tools.eyebrow} title={e.tools.title} />
        <Marquee
          items={e.tools.items}
          label={e.tools.title}
          className="mt-14 border-y border-line py-8"
          itemClassName="font-mono text-[clamp(1.25rem,2.4vw,2rem)] font-medium text-fg"
          duration={50}
        />
      </Section>
    </>
  )
}
