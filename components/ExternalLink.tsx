import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export function ExternalLink({
  href,
  lang,
  newTabLabel,
  className,
  children,
}: {
  href: string
  lang?: string
  newTabLabel: string
  className?: string
  children: ReactNode
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      lang={lang}
      className={cn(
        'link-slide inline font-medium text-royal transition-colors duration-150 hover:text-navy',
        className,
      )}
    >
      {children}
      <span className="sr-only">{` (${newTabLabel})`}</span>
    </a>
  )
}
