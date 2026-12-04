import { Counter } from './Counter'
import { Reveal } from './Reveal'

/**
 * Borderless stat: huge regular-weight numeral, mono caption underneath.
 * The hairline above the row is drawn by the parent.
 */
export function StatCard({
  value,
  suffix = '',
  label,
  delay = 0,
}: {
  value: number
  suffix?: string
  label: string
  delay?: number
}) {
  return (
    <Reveal delay={delay}>
      <div>
        <p className="text-display font-normal leading-none tracking-tight text-navy">
          <Counter value={value} suffix={suffix} />
        </p>
        <p className="mt-4 max-w-[32ch] font-mono text-small uppercase text-secondary">{label}</p>
      </div>
    </Reveal>
  )
}
