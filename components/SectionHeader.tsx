import { cn } from '@/lib/utils'
import { Reveal } from './Reveal'

/**
 * Editorial section header: mono eyebrow with numeric index
 * ("01 / Expertise"), large Inter Tight headline, optional description.
 * Left-aligned; on wide screens the description sits in a right column.
 */
export function SectionHeader({
  index,
  eyebrow,
  title,
  description,
  dark = false,
  className,
}: {
  index?: string
  eyebrow: string
  title: string
  description?: string
  dark?: boolean
  className?: string
}) {
  return (
    <Reveal className={cn('grid gap-6 lg:grid-cols-12 lg:items-end', className)}>
      <div className="lg:col-span-8">
        <p
          className={cn(
            'font-mono text-small uppercase',
            dark ? 'text-white/60' : 'text-secondary'
          )}
        >
          {index && <span className={dark ? 'text-white/60' : 'text-royal'}>{index} / </span>}
          {eyebrow}
        </p>
        <h2
          className={cn(
            'mt-4 text-h2',
            dark ? 'text-white' : 'text-navy'
          )}
        >
          {title}
        </h2>
      </div>
      {description && (
        <p
          className={cn(
            'max-w-measure text-copy lg:col-span-4',
            dark ? 'text-white/70' : 'text-secondary'
          )}
        >
          {description}
        </p>
      )}
    </Reveal>
  )
}
