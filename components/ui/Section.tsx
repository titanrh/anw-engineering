import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export type Tone = 'dark' | 'abyss' | 'light' | 'mist'

/**
 * Page section with a tone (sets the theme variables for everything inside).
 * `sheet` makes a light section slide over the previous one with rounded top
 * corners; `grid` adds the blueprint grid; `glow` a Cherenkov pool of light.
 */
export function Section({
  tone = 'dark',
  sheet = false,
  grid = false,
  glow = false,
  grain = false,
  narrow = false,
  className,
  innerClassName,
  id,
  labelledBy,
  children,
}: {
  tone?: Tone
  sheet?: boolean
  grid?: boolean
  glow?: boolean
  grain?: boolean
  /** Reading width (legal text) instead of the full shell. */
  narrow?: boolean
  className?: string
  innerClassName?: string
  id?: string
  labelledBy?: string
  children: ReactNode
}) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      className={cn(`tone-${tone} relative`, sheet && 'sheet', grain && 'grain', className)}
    >
      {grid && <div aria-hidden className="grid-bp grid-bp-fade pointer-events-none absolute inset-0" />}
      {glow && (
        <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="glow-pool -top-48 end-[-12rem] h-[34rem] w-[34rem] opacity-70" />
        </div>
      )}
      <div className={cn('relative mx-auto px-6 section-pad', narrow ? 'max-w-3xl' : 'max-w-shell', innerClassName)}>{children}</div>
    </section>
  )
}
