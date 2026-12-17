import { cn, pad2 } from '@/lib/utils'
import { Reveal } from './Reveal'

export type RowItem = {
  title: string
  text: string
  detail?: string
}

/**
 * Editorial row list. Each row: wide title, description, optional detail
 * (always visible — nothing hides behind hover). On hover a Cherenkov line
 * sweeps along the row's base and the title leans in. Numbers only when the
 * rows really are a sequence (`numbered`).
 */
export function RowList({
  items,
  numbered = false,
  startIndex = 1,
}: {
  items: RowItem[]
  numbered?: boolean
  startIndex?: number
}) {
  const List = numbered ? 'ol' : 'ul'
  return (
    <List className="border-t border-line">
      {items.map((item, i) => (
        <Reveal
          as="li"
          key={item.title}
          delay={i * 0.07}
          className="group relative grid gap-3 border-b border-line py-8 sm:grid-cols-12 sm:gap-8 sm:py-10"
        >
          <span
            aria-hidden
            className="absolute inset-x-0 -bottom-px h-px origin-left scale-x-0 bg-gradient-to-r from-glow via-ion to-transparent transition-transform duration-700 ease-out group-hover:scale-x-100 rtl:origin-right rtl:bg-gradient-to-l"
          />
          {numbered && (
            <span className="font-mono text-small text-accent sm:col-span-1">
              {pad2(startIndex + i)}
            </span>
          )}
          <h3
            className={cn(
              'font-display wide text-h3 text-fg transition-transform duration-500 ease-out group-hover:translate-x-2 rtl:group-hover:-translate-x-2',
              numbered ? 'sm:col-span-4' : 'sm:col-span-5'
            )}
          >
            {item.title}
          </h3>
          <div className="sm:col-span-7">
            <p className="max-w-measure text-copy text-fg-body">{item.text}</p>
            {item.detail && <p className="mt-2 max-w-measure text-copy text-fg-muted">{item.detail}</p>}
          </div>
        </Reveal>
      ))}
    </List>
  )
}
