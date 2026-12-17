import { cn } from '@/lib/utils'

/**
 * Plan view of a reactor vessel, drawn like an engineering sheet: vessel
 * walls, a hexagonal core outline, dash-dot centre lines and a dimension arc.
 * Strokes plot themselves in on load (pathLength trick), then the drawing
 * turns very slowly. Decorative only.
 */
export function BlueprintMark({ className }: { className?: string }) {
  const hex = (r: number) =>
    Array.from({ length: 6 }, (_, i) => {
      const a = (Math.PI / 3) * i + Math.PI / 6
      return `${(200 + r * Math.cos(a)).toFixed(1)},${(200 + r * Math.sin(a)).toFixed(1)}`
    }).join(' ')

  const ticks = Array.from({ length: 36 }, (_, i) => {
    const a = (Math.PI * 2 * i) / 36
    const inner = i % 3 === 0 ? 176 : 182
    return {
      x1: 200 + inner * Math.cos(a),
      y1: 200 + inner * Math.sin(a),
      x2: 200 + 188 * Math.cos(a),
      y2: 200 + 188 * Math.sin(a),
    }
  })

  return (
    <svg viewBox="0 0 400 400" aria-hidden className={cn('blueprint-mark', className)} fill="none">
      <g data-loop="" className="bp-spin">
        <circle className="bp-stroke" pathLength={1} cx="200" cy="200" r="188" stroke="currentColor" strokeOpacity="0.5" />
        <circle className="bp-stroke [--bp-d:200ms]" pathLength={1} cx="200" cy="200" r="150" stroke="currentColor" strokeOpacity="0.35" />
        <polygon className="bp-stroke [--bp-d:400ms]" pathLength={1} points={hex(118)} stroke="#7FE7FF" strokeOpacity="0.55" />
        <polygon className="bp-stroke [--bp-d:550ms]" pathLength={1} points={hex(70)} stroke="currentColor" strokeOpacity="0.35" />
        <polygon className="bp-stroke [--bp-d:700ms]" pathLength={1} points={hex(26)} stroke="#C9A24B" strokeOpacity="0.8" />
        <g stroke="currentColor" strokeOpacity="0.4">
          {ticks.map((t, i) => (
            <line key={i} x1={t.x1.toFixed(1)} y1={t.y1.toFixed(1)} x2={t.x2.toFixed(1)} y2={t.y2.toFixed(1)} />
          ))}
        </g>
      </g>
      <g className="bp-fade" stroke="currentColor" strokeOpacity="0.35" strokeDasharray="14 4 2 4">
        <line x1="200" y1="0" x2="200" y2="400" />
        <line x1="0" y1="200" x2="400" y2="200" />
      </g>
      <path className="bp-stroke [--bp-d:900ms]" pathLength={1} d="M 58 342 A 200 200 0 0 1 58 58" stroke="#4F8BFF" strokeOpacity="0.7" />
      <circle cx="200" cy="200" r="3" fill="#C9A24B" />
    </svg>
  )
}
