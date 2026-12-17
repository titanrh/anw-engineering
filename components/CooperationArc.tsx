import { cn } from '@/lib/utils'

/**
 * Two offices joined by a trajectory: gold node (Rabat design office) and
 * blue node (Paris), with a pulse of light travelling between them.
 * Decorative only.
 */
export function CooperationArc({ className }: { className?: string }) {
  const path = 'M64 176 C 150 36, 330 10, 420 96'
  return (
    <svg viewBox="0 0 480 220" fill="none" aria-hidden className={cn('overflow-visible', className)}>
      <defs>
        <linearGradient id="coop-arc" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#C9A24B" />
          <stop offset="1" stopColor="#7FE7FF" />
        </linearGradient>
      </defs>
      <path d={path} stroke="url(#coop-arc)" strokeOpacity="0.4" strokeDasharray="2 7" strokeLinecap="round" />
      <path d={path} pathLength={1} stroke="url(#coop-arc)" strokeWidth="2.5" strokeLinecap="round" className="arc-pulse" data-loop="" />
      {[
        { x: 64, y: 176, color: '#C9A24B' },
        { x: 420, y: 96, color: '#7FE7FF' },
      ].map((node) => (
        <g key={node.x}>
          <circle cx={node.x} cy={node.y} r="7" fill={node.color} fillOpacity="0.35" className="arc-ring" data-loop="" />
          <circle cx={node.x} cy={node.y} r="5" fill={node.color} />
        </g>
      ))}
    </svg>
  )
}
