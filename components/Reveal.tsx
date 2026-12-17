import type { CSSProperties, ReactNode } from 'react'

export type RevealVariant = 'up' | 'fade' | 'blur' | 'scale' | 'clip'
type RevealTag = 'div' | 'li' | 'section' | 'article' | 'aside' | 'figure' | 'p' | 'span' | 'header'

/**
 * Scroll reveal. A server component: it only marks the element with
 * `data-reveal`; the client RevealObserver adds `data-revealed` when it comes
 * into view. Styles hide the element only after the observer has marked the
 * page ready, so server HTML (no JS, crawlers) is always fully visible.
 * `delay` is in seconds.
 */
export function Reveal({
  children,
  delay = 0,
  className,
  as = 'div',
  variant = 'up',
  style,
  id,
}: {
  children: ReactNode
  delay?: number
  className?: string
  as?: RevealTag
  variant?: RevealVariant
  style?: CSSProperties
  id?: string
}) {
  const Tag = as
  return (
    <Tag
      id={id}
      data-reveal={variant}
      className={className}
      style={{ ...style, ['--reveal-delay' as string]: `${Math.round(delay * 1000)}ms` } as CSSProperties}
    >
      {children}
    </Tag>
  )
}
