import { Fragment, type CSSProperties } from 'react'
import { cn } from '@/lib/utils'

type KineticTag = 'h1' | 'h2' | 'h3' | 'p'

/**
 * Headline whose words rise out of a mask, one after another. Words are never
 * split into letters, so Arabic joins stay intact.
 *  - default: plays when scrolled into view (RevealObserver)
 *  - `load`: plays on page load with pure CSS (above-the-fold heroes)
 * Headings expose the whole sentence once via aria-label; the animated word
 * pieces are hidden from assistive tech. Server HTML always holds the text.
 */
export function KineticText({
  text,
  as = 'h2',
  className,
  load = false,
  delay = 0,
  id,
}: {
  text: string
  as?: KineticTag
  className?: string
  load?: boolean
  /** seconds */
  delay?: number
  id?: string
}) {
  const Tag = as
  const isHeading = as !== 'p'
  const words = text.trim().split(/\s+/)
  const ms = `${Math.round(delay * 1000)}ms`

  return (
    <Tag
      id={id}
      aria-label={isHeading ? text : undefined}
      data-reveal={load ? undefined : 'kinetic'}
      className={cn(load && 'kinetic-load', className)}
      style={{ ['--reveal-delay' as string]: ms, ['--load-delay' as string]: load ? `${120 + Math.round(delay * 1000)}ms` : undefined } as CSSProperties}
    >
      {words.map((word, i) => (
        <Fragment key={i}>
          <span className="kw" aria-hidden={isHeading || undefined}>
            <span className="kw-i" style={{ ['--i' as string]: i } as CSSProperties}>
              {word}
            </span>
          </span>
          {i < words.length - 1 ? ' ' : null}
        </Fragment>
      ))}
    </Tag>
  )
}
