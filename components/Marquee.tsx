import type { CSSProperties } from 'react'
import { cn } from '@/lib/utils'

/**
 * Endless strip of items (pauses on hover, with the site's motion toggle and
 * under reduced motion, where it becomes a static wrapped list). The second
 * copy exists only for the loop and is hidden from assistive tech.
 */
export function Marquee({
  items,
  label,
  className,
  itemClassName,
  duration = 40,
}: {
  items: string[]
  label?: string
  className?: string
  itemClassName?: string
  /** seconds per loop */
  duration?: number
}) {
  const track = (hidden: boolean) => (
    <ul className="marquee-track" aria-hidden={hidden || undefined} aria-label={hidden ? undefined : label}>
      {items.map((item) => (
        <li key={item} className={cn('flex shrink-0 items-center gap-3 whitespace-nowrap', itemClassName)}>
          <svg aria-hidden viewBox="0 0 12 12" className="h-2.5 w-2.5 shrink-0 text-accent">
            <path d="M6 0.8 10.5 3.4v5.2L6 11.2 1.5 8.6V3.4Z" fill="none" stroke="currentColor" strokeWidth="1.2" />
          </svg>
          {item}
        </li>
      ))}
    </ul>
  )

  return (
    <div className={cn('marquee', className)} style={{ ['--marquee-duration' as string]: `${duration}s` } as CSSProperties}>
      {track(false)}
      {track(true)}
    </div>
  )
}
