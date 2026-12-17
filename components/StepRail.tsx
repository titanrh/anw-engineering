import { cn, pad2 } from '@/lib/utils'
import { Reveal } from './Reveal'

export type RailStep = { title: string; text: string; period?: string }

/**
 * A real sequence laid along a rail that draws itself in. Each stop shows
 * its period when it has one, otherwise its position in the sequence.
 */
export function StepRail({ items, className }: { items: RailStep[]; className?: string }) {
  const cols = items.length >= 4 ? 'sm:grid-cols-2 lg:grid-cols-4' : 'md:grid-cols-3'
  const railFrom = items.length >= 4 ? 'lg:block' : 'md:block'
  return (
    <div className={cn('relative', className)}>
      <Reveal variant="fade" className={cn('pointer-events-none absolute inset-x-0 top-[7px] hidden', railFrom)}>
        <span aria-hidden className="draw-line block h-px bg-gradient-to-r from-glow via-ion to-gold rtl:bg-gradient-to-l" />
      </Reveal>
      <ol className={cn('relative grid gap-10 md:gap-6', cols)}>
        {items.map((item, i) => (
          <Reveal as="li" key={item.title} delay={i * 0.12} className="relative">
            <span
              aria-hidden
              className="relative block h-[15px] w-[15px] rounded-full border-2 border-accent bg-surface shadow-[0_0_16px_rgb(var(--accent)/0.6)]"
            />
            <p className="mt-6 font-mono text-small text-accent">{item.period ?? pad2(i + 1)}</p>
            <h3 className="mt-3 font-display wide text-h3 text-fg">{item.title}</h3>
            <p className="mt-3 max-w-measure text-copy text-fg-muted">{item.text}</p>
          </Reveal>
        ))}
      </ol>
    </div>
  )
}
