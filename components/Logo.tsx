import { cn } from '@/lib/utils'

/**
 * Gold atom mark — the ONLY place gold survives in the UI (it is gold in
 * the logo file). Wordmark is set in Inter Tight, sentence case.
 * Swap /public/logo.svg for the real logo file when ready.
 */
export function AtomMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <circle cx="24" cy="24" r="3.2" fill="#C9A24B" />
      <g stroke="#C9A24B" strokeWidth="1.4">
        <ellipse cx="24" cy="24" rx="20" ry="8" />
        <ellipse cx="24" cy="24" rx="20" ry="8" transform="rotate(60 24 24)" />
        <ellipse cx="24" cy="24" rx="20" ry="8" transform="rotate(120 24 24)" />
      </g>
    </svg>
  )
}

export function Logo({ dark = false, compact = false }: { dark?: boolean; compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <AtomMark className="h-8 w-8 shrink-0" />
      {!compact && (
        <span
          className={cn(
            'text-copy font-medium tracking-tight',
            dark ? 'text-navy' : 'text-white'
          )}
        >
          ANW Engineering
        </span>
      )}
    </span>
  )
}
