import { cn } from '@/lib/utils'

/**
 * Gold atom mark. The orbits turn once when the parent link (.group) is
 * hovered or focused; the nucleus breathes a soft glow.
 */
export function AtomMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <circle cx="24" cy="24" r="7" fill="#C9A24B" opacity="0.16" />
      <circle cx="24" cy="24" r="3.2" fill="#C9A24B" />
      <g
        stroke="#C9A24B"
        strokeWidth="1.4"
        className="origin-center transition-transform duration-[1400ms] ease-out [transform-box:fill-box] group-hover:rotate-[120deg] group-focus-visible:rotate-[120deg]"
      >
        <ellipse cx="24" cy="24" rx="20" ry="8" />
        <ellipse cx="24" cy="24" rx="20" ry="8" transform="rotate(60 24 24)" />
        <ellipse cx="24" cy="24" rx="20" ry="8" transform="rotate(120 24 24)" />
      </g>
    </svg>
  )
}

export function Logo({ compact = false, className }: { compact?: boolean; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <AtomMark className="h-9 w-9 shrink-0" />
      {!compact && (
        <span className="font-display wide text-[1.0625rem] font-semibold tracking-[-0.01em] text-fg">
          ANW Engineering
        </span>
      )}
    </span>
  )
}
