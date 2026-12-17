import type { CSSProperties } from 'react'
import Image from 'next/image'
import { Cog, DraftingCompass, ShieldCheck } from 'lucide-react'
import { getContent } from '@/lib/content'
import { NEWS_URLS, newsHomePreviewIds, newsItems } from '@/content/news'
import { nuclearContent } from '@/content/nuclear'
import { localizedPath, type Locale } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { ExternalLink } from '@/components/ExternalLink'
import { SectionHeader } from '@/components/SectionHeader'
import { StatCard } from '@/components/StatCard'
import { Reveal } from '@/components/Reveal'
import { KineticText } from '@/components/KineticText'
import { Marquee } from '@/components/Marquee'
import { ReactorCanvas } from '@/components/ReactorCanvas'
import { LifecycleScroller } from '@/components/LifecycleScroller'
import { CooperationArc } from '@/components/CooperationArc'
import { Section } from '@/components/ui/Section'
import { ButtonLink } from '@/components/ui/ButtonLink'
import { MotionToggle } from '@/components/motion/MotionToggle'

const delay = (ms: number) => ({ ['--load-delay' as string]: `${ms}ms` }) as CSSProperties
const expertiseIcons = [DraftingCompass, Cog, ShieldCheck]

export default async function HomePage({ params }: { params: Promise<{ lang: Locale }> }) {
  const { lang } = await params
  const c = getContent(lang)
  const h = c.home
  const n = nuclearContent[lang]
  const contactHref = localizedPath(lang, '/contact')
  const localeNews = newsItems[lang]
  const previewNews = newsHomePreviewIds.flatMap((id) => {
    const item = localeNews.find((entry) => entry.id === id)
    if (!item) return []
    const link = id === 'item-3' ? item.links[1] : item.links[0]
    return link ? [{ item, link }] : []
  })

  return (
    <>
      {/* ── Hero: the reactor core, live ─────────────────────────────── */}
      <section className="tone-dark grain relative isolate flex min-h-[100svh] flex-col overflow-hidden">
        <Image
          src="/images/hero-smr.jpg"
          alt={h.hero.imageAlt}
          fill
          priority
          sizes="100vw"
          className="-z-20 animate-slow-zoom object-cover object-center opacity-35 mix-blend-luminosity"
        />
        <div aria-hidden className="hero-scrim absolute inset-0 -z-10" />
        <div aria-hidden className="grid-bp grid-bp-fade pointer-events-none absolute inset-0 -z-10" />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 opacity-35 [mask-image:radial-gradient(ellipse_at_70%_85%,#000_20%,transparent_70%)] lg:start-auto lg:w-[64%] lg:opacity-100 lg:[mask-image:linear-gradient(90deg,transparent,#000_30%)] rtl:lg:[mask-image:linear-gradient(270deg,transparent,#000_30%)]"
        >
          <ReactorCanvas className="load-in" />
        </div>

        <div className="relative mx-auto flex w-full max-w-shell flex-1 flex-col justify-end px-6 pb-10 pt-36 lg:pb-14">
          <p className="eyebrow load-in">{h.hero.eyebrow}</p>
          <KineticText
            as="h1"
            load
            text={h.hero.title}
            className="mt-6 max-w-[13ch] font-display wide text-mega text-fg"
          />
          <div className="mt-10 grid gap-10 lg:grid-cols-12 lg:items-end">
            <div className="load-in space-y-4 lg:col-span-6" style={delay(520)}>
              <p className="max-w-measure text-lead text-fg-body">{n.home.heroParagraphs[0]}</p>
              {n.home.heroParagraphs.slice(1).map((paragraph) => (
                <p key={paragraph} className="max-w-measure text-copy text-fg-muted">
                  {paragraph}
                </p>
              ))}
            </div>
            <div className="load-in order-first flex flex-wrap gap-4 lg:order-none lg:col-span-6 lg:justify-end" style={delay(680)}>
              <ButtonLink href={contactHref}>{h.hero.primaryCta}</ButtonLink>
              <ButtonLink href={localizedPath(lang, '/expertise')} variant="ghost">
                {h.hero.secondaryCta}
              </ButtonLink>
            </div>
          </div>
          <div className="load-in mt-14 flex items-center justify-between gap-6 border-t border-line pt-5" style={delay(860)}>
            <span aria-hidden className="relative block h-10 w-px overflow-hidden bg-line">
              <span data-loop="" className="absolute inset-0 animate-scroll-cue bg-gradient-to-b from-ion to-glow" />
            </span>
            <MotionToggle pauseLabel={c.motion.pause} playLabel={c.motion.play} />
          </div>
        </div>
      </section>

      {/* ── What you can entrust to us ───────────────────────────────── */}
      <Section tone="dark" grid>
        <div className="grid gap-12 lg:grid-cols-12">
          <KineticText as="h2" text={n.home.entrust.title} className="font-display wide text-h2 text-fg lg:col-span-5" />
          <div className="space-y-6 lg:col-span-7">
            <Reveal>
              <p className="max-w-measure text-lead text-fg-body">{n.home.entrust.p1}</p>
            </Reveal>
            <Reveal delay={0.12} className="panel p-6 sm:p-8">
              <p className="max-w-measure text-copy text-fg-muted">
                <strong className="font-semibold text-fg">{n.home.entrust.p2Label}</strong> {n.home.entrust.p2Body}
              </p>
            </Reveal>
          </div>
        </div>
      </Section>

      {/* ── Founder & intro: light sheet ─────────────────────────────── */}
      <Section tone="light" sheet>
        <Reveal as="p" variant="fade" className="eyebrow">
          {h.intro.eyebrow}
        </Reveal>
        <div className="mt-10 grid gap-14 lg:grid-cols-12">
          <blockquote className="relative lg:col-span-7">
            <span aria-hidden className="absolute -top-10 start-0 font-display text-[7rem] leading-none text-gold/40">
              “
            </span>
            <KineticText
              as="p"
              text={h.intro.quote}
              className="relative font-display wide text-[clamp(1.75rem,3.3vw,2.875rem)] font-medium leading-[1.14] tracking-[-0.02em] text-fg"
            />
          </blockquote>
          <div className="space-y-5 lg:col-span-5">
            {n.home.aboutAdditions.map((paragraph, index) => (
              <Reveal key={index} delay={0.1 + index * 0.08}>
                <p className="max-w-measure text-copy text-fg-body">{paragraph}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </Section>

      {/* ── Figures + why clients choose ANW ─────────────────────────── */}
      <Section tone="abyss" sheet glow>
        <SectionHeader eyebrow={h.stats.eyebrow} title={h.stats.title} />
        <div className="mt-16 grid gap-12 sm:grid-cols-3">
          {h.stats.items.map((item, i) => (
            <StatCard
              key={item.label}
              value={item.value}
              suffix={'suffix' in item ? item.suffix : undefined}
              label={item.label}
              delay={i * 0.1}
            />
          ))}
        </div>

        <SectionHeader eyebrow={h.why.eyebrow} title={h.why.title} className="mt-32 lg:mt-44" />
        <ul className="mt-14 grid gap-5 md:grid-cols-2">
          {h.why.items.map((item, i) => (
            <Reveal as="li" key={item.title} delay={(i % 2) * 0.1} className="h-full">
              <div data-tilt="" className="h-full transition-transform duration-500 ease-out">
                <article data-spotlight="" className="panel h-full p-8 lg:p-10">
                  <svg aria-hidden viewBox="0 0 24 24" className="h-7 w-7 text-ion">
                    <path d="M12 2 20.7 7v10L12 22l-8.7-5V7Z" fill="none" stroke="currentColor" strokeWidth="1.2" />
                    <circle cx="12" cy="12" r="2.4" fill="currentColor" />
                  </svg>
                  <h3 className="mt-8 font-display wide text-h3 text-fg">{item.title}</h3>
                  <p className="mt-4 text-copy text-fg-body">{item.text}</p>
                  {'detail' in item && item.detail && <p className="mt-2 text-copy text-fg-muted">{item.detail}</p>}
                </article>
              </div>
            </Reveal>
          ))}
        </ul>
      </Section>

      {/* ── Expertise: stacking sheets + tools ───────────────────────── */}
      <Section tone="light" sheet>
        <SectionHeader eyebrow={h.expertise.eyebrow} title={h.expertise.title} />
        <ul className="mt-16 space-y-6">
          {h.expertise.items.map((item, i) => {
            const Icon = expertiseIcons[i % expertiseIcons.length]
            return (
              <li key={item.title} className="lg:sticky" style={{ top: `calc(6.5rem + ${i * 1.75}rem)` }}>
                <Reveal variant="scale">
                  <article className="tone-abyss grain relative grid gap-8 overflow-hidden rounded-panel p-8 shadow-[0_40px_80px_-50px_rgba(4,9,21,0.8)] sm:p-10 lg:grid-cols-12 lg:items-center lg:p-14">
                    <div aria-hidden className="glow-pool -end-24 -top-24 h-72 w-72 opacity-60" />
                    <div className="relative lg:col-span-2">
                      <span className="grid h-16 w-16 place-items-center rounded-2xl border border-line bg-fg/[0.04] text-ion shadow-[0_0_40px_-8px_rgba(127,231,255,0.6)]">
                        <Icon size={28} strokeWidth={1.4} aria-hidden />
                      </span>
                    </div>
                    <h3 className="relative font-display wide text-[clamp(1.625rem,2.8vw,2.5rem)] font-semibold leading-[1.08] tracking-[-0.025em] text-fg lg:col-span-5">
                      {item.title}
                    </h3>
                    <p className="relative max-w-measure text-lead text-fg-body lg:col-span-5">{item.text}</p>
                  </article>
                </Reveal>
              </li>
            )
          })}
        </ul>

        <Reveal className="mt-24">
          <p className="eyebrow">{h.expertise.toolsTitle}</p>
        </Reveal>
        <Marquee
          items={h.expertise.tools}
          label={h.expertise.toolsTitle}
          className="mt-8 border-y border-line py-8"
          itemClassName="font-mono text-[clamp(1.25rem,2.4vw,2rem)] font-medium text-fg"
        />
        <Reveal className="mt-12">
          <ButtonLink href={localizedPath(lang, '/expertise')} variant="ghost">
            {h.expertise.cta}
          </ButtonLink>
        </Reveal>
      </Section>

      {/* ── Lifecycle: pinned, scroll-driven ─────────────────────────── */}
      <Section tone="dark" sheet grid>
        <SectionHeader eyebrow={h.lifecycle.eyebrow} title={h.lifecycle.title} />
        <div className="mt-16 lg:mt-0">
          <LifecycleScroller steps={h.lifecycle.steps} ariaLabel={h.lifecycle.stagesLabel} stageLabel={c.howWeWork.labels.stage} />
        </div>
        <Reveal className="mt-12">
          <ButtonLink href={localizedPath(lang, '/how-we-work')} variant="ghost">
            {h.lifecycle.cta}
          </ButtonLink>
        </Reveal>
      </Section>

      {/* ── Engagement models ────────────────────────────────────────── */}
      <Section tone="mist" sheet>
        <SectionHeader eyebrow={h.engagement.eyebrow} title={h.engagement.title} />
        <ul className="mt-16 grid gap-5 lg:grid-cols-3">
          {h.engagement.items.map((item, i) => {
            const featured = 'badge' in item && Boolean(item.badge)
            return (
              <Reveal as="li" key={item.title} delay={i * 0.1} className="h-full">
                <article
                  data-spotlight=""
                  className={cn(
                    'panel flex h-full flex-col p-8 lg:p-10',
                    featured && 'border-accent/40 bg-surface-raised shadow-[0_30px_70px_-40px_rgba(26,58,138,0.55)]'
                  )}
                >
                  {featured && (
                    <span
                      aria-hidden
                      className="absolute inset-x-8 top-0 h-[2px] rounded-full bg-gradient-to-r from-gold via-glow to-ion"
                    />
                  )}
                  {'badge' in item && item.badge && (
                    <p className="mb-6 inline-flex self-start rounded-full bg-gold/15 px-3 py-1 text-micro text-gold-ink">
                      {item.badge}
                    </p>
                  )}
                  <h3 className="font-display wide text-h3 text-fg">{item.title}</h3>
                  <p className="mt-4 text-copy text-fg-body">{item.text}</p>
                </article>
              </Reveal>
            )
          })}
        </ul>
        <Reveal className="mt-12">
          <ButtonLink href={localizedPath(lang, '/engagement-models')} variant="ghost">
            {h.engagement.cta}
          </ButtonLink>
        </Reveal>
      </Section>

      {/* ── Cooperation ──────────────────────────────────────────────── */}
      <Section tone="dark" sheet glow>
        <div className="grid gap-14 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <KineticText as="h2" text={n.home.cooperation.title} className="font-display wide text-h2 text-fg" />
            <Reveal variant="fade" delay={0.2} className="mt-12">
              <CooperationArc className="w-full max-w-md" />
            </Reveal>
          </div>
          <div className="space-y-6 lg:col-span-6">
            {n.home.cooperation.paragraphs.map((paragraph, index) => (
              <Reveal key={index} delay={index * 0.1}>
                <p className="max-w-measure text-lead text-fg-body">{paragraph}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </Section>

      {/* ── News ─────────────────────────────────────────────────────── */}
      <Section tone="light" sheet>
        <div className="flex flex-col justify-between gap-8 sm:flex-row sm:items-end">
          <KineticText as="h2" text={n.home.newsPreview.title} className="font-display wide text-h2 text-fg" />
          <Reveal variant="fade">
            <ButtonLink href={localizedPath(lang, '/news')}>{n.home.newsPreview.cta}</ButtonLink>
          </Reveal>
        </div>
        <ul className="mt-14 grid grid-cols-1 gap-5 lg:grid-cols-3">
          {previewNews.map(({ item, link }, i) => (
            <Reveal as="li" key={item.id} delay={i * 0.1} className="h-full">
              <article data-spotlight="" className="panel flex h-full flex-col justify-between p-7">
                <div>
                  <div className="flex items-center justify-between gap-4">
                    <p className="text-small font-semibold text-accent">{item.source}</p>
                    <time dateTime={item.isoDate} className="font-mono text-micro text-fg-muted">
                      {item.dateLabel}
                    </time>
                  </div>
                  <p className="mt-5 text-copy text-fg-body">{item.body}</p>
                </div>
                <div className="mt-8 border-t border-line pt-5">
                  <ExternalLink href={NEWS_URLS[link.urlKey]} lang={link.lang} newTabLabel={n.ui.externalLinkNewTab} className="text-copy">
                    {link.label}
                  </ExternalLink>
                </div>
              </article>
            </Reveal>
          ))}
        </ul>
      </Section>
    </>
  )
}
