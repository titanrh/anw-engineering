import { Counter } from './Counter'
import { Reveal } from './Reveal'

/**
 * Figure: a wide Cherenkov-lit numeral that counts up, its unit set smaller
 * beside it, and the caption underneath. A short glowing rule draws in above.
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
  const unit = suffix.trim()
  return (
    <Reveal delay={delay} className="relative border-t border-line pt-8">
      <span
        aria-hidden
        className="draw-line absolute start-0 top-[-1px] h-px w-20 bg-gradient-to-r from-ion to-glow rtl:bg-gradient-to-l"
      />
      <p className="flex items-baseline gap-3 font-display leading-none">
        <span className="wider text-cherenkov text-[clamp(3.5rem,7.5vw,6.5rem)] font-semibold tracking-[-0.045em]">
          <Counter value={value} />
        </span>
        {unit && <span className="wide text-h3 font-medium text-fg-muted">{unit}</span>}
      </p>
      <p className="mt-6 max-w-[30ch] text-copy text-fg-muted">{label}</p>
    </Reveal>
  )
}
