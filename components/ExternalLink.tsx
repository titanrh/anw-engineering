import type { ReactNode } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { cn } from '@/lib/utils'

/** Screen-reader note appended to any link that opens a new tab. */
export function NewTabNote({ label }: { label: string }) {
  return <span className="sr-only">{` (${label})`}</span>
}

/** Link to another site: opens in a new tab, says so to screen readers. */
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
        'link-slide group/ext inline font-medium text-accent transition-colors duration-150 hover:text-fg',
        className,
      )}
    >
      {children}
      <ArrowUpRight
        size={14}
        aria-hidden
        className="ms-0.5 inline-block align-[-0.1em] transition-transform duration-300 group-hover/ext:-translate-y-0.5 group-hover/ext:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover/ext:-translate-x-0.5"
      />
      <NewTabNote label={newTabLabel} />
    </a>
  )
}
