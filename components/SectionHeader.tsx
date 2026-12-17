import { cn } from '@/lib/utils'
import { KineticText } from './KineticText'
import { Reveal } from './Reveal'

/**
 * Section header: sentence-case eyebrow with a drawn leader line, a wide
 * kinetic headline, and an optional description in the side column.
 * Colours follow the section tone.
 */
export function SectionHeader({
  eyebrow,
  title,
  description,
  className,
  titleId,
  as = 'h2',
}: {
  eyebrow?: string
  title: string
  description?: string
  className?: string
  titleId?: string
  as?: 'h2' | 'h3'
}) {
  return (
    <div className={cn('grid gap-8 lg:grid-cols-12 lg:items-end', className)}>
      <div className={description ? 'lg:col-span-7' : 'lg:col-span-10'}>
        {eyebrow && (
          <Reveal as="p" variant="fade" className="eyebrow">
            {eyebrow}
          </Reveal>
        )}
        <KineticText
          as={as}
          id={titleId}
          text={title}
          delay={0.05}
          className={cn('max-w-[22ch] font-display wide text-h2 text-fg', eyebrow && 'mt-5')}
        />
      </div>
      {description && (
        <Reveal delay={0.2} className="lg:col-span-5">
          <p className="max-w-measure text-lead text-fg-muted">{description}</p>
        </Reveal>
      )}
    </div>
  )
}
