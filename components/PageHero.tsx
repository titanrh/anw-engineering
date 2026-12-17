import type { CSSProperties, ReactNode } from 'react'
import { BlueprintMark } from './BlueprintMark'
import { KineticText } from './KineticText'

/**
 * Inner-page hero: dark reactor-pool backdrop with a blueprint grid, a
 * vessel drawing that plots itself in, and a kinetic headline that plays on
 * load. A Cherenkov line draws across the bottom edge.
 */
export function PageHero({
  eyebrow,
  title,
  intro,
  children,
}: {
  eyebrow?: string
  title: string
  intro?: string
  children?: ReactNode
}) {
  return (
    <section className="tone-dark grain relative overflow-hidden">
      <div aria-hidden className="grid-bp grid-bp-fade pointer-events-none absolute inset-0" />
      <div aria-hidden className="glow-pool pointer-events-none -top-56 end-[-14rem] h-[40rem] w-[40rem]" />
      <BlueprintMark className="pointer-events-none absolute -end-24 top-24 hidden h-[34rem] w-[34rem] text-glow/70 lg:block xl:end-[-2rem]" />

      <div className="relative mx-auto max-w-shell px-6 pb-20 pt-36 lg:pb-28 lg:pt-48">
        {eyebrow && <p className="eyebrow load-in">{eyebrow}</p>}
        <KineticText
          as="h1"
          load
          text={title}
          className="mt-6 max-w-[17ch] font-display wide text-display text-fg"
        />
        {(intro || children) && (
          <div className="mt-10 grid gap-8 lg:mt-12 lg:grid-cols-12">
            {intro && (
              <p
                className="load-in max-w-measure text-lead text-fg-muted lg:col-span-7"
                style={{ ['--load-delay' as string]: '420ms' } as CSSProperties}
              >
                {intro}
              </p>
            )}
            {children}
          </div>
        )}
      </div>

      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-px origin-left animate-draw-x bg-gradient-to-r from-transparent via-glow/70 to-transparent rtl:origin-right"
      />
    </section>
  )
}
