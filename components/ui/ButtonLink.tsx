import Link from 'next/link'
import type { ReactNode } from 'react'
import { ArrowRight } from 'lucide-react'
import { cn } from '@/lib/utils'

/**
 * Pill button-link. Primary carries the only arrow (an action that moves you
 * forward); ghost is the quiet alternative. Both lean toward the cursor
 * (data-magnetic, driven by PointerEffects). Colours follow the section tone.
 */
export function ButtonLink({
  href,
  children,
  variant = 'primary',
  size = 'md',
  className,
}: {
  href: string
  children: ReactNode
  variant?: 'primary' | 'ghost'
  size?: 'md' | 'sm'
  className?: string
}) {
  const cls = cn('btn', variant === 'primary' ? 'btn-primary' : 'btn-ghost', size === 'sm' && 'btn-sm', className)
  const inner = (
    <>
      <span>{children}</span>
      {variant === 'primary' && (
        <span className="btn-arrow" aria-hidden>
          <ArrowRight size={15} strokeWidth={2.25} />
        </span>
      )}
    </>
  )


  return (
    <Link href={href} className={cls} data-magnetic="">
      {inner}
    </Link>
  )
}
