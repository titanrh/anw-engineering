import { Reveal } from './Reveal'

export type RowItem = {
  title: string
  text: string
  detail?: string
}

/**
 * Editorial row list — replaces cards. Each row: mono index, title,
 * one-line description; the supporting sentence is always present in the
 * DOM and visible on mobile, focus and (on desktop) hover. Rows nudge 4px
 * on hover. Separated by hairlines, no boxes.
 */
export function RowList({ items, startIndex = 1 }: { items: RowItem[]; startIndex?: number }) {
  return (
    <ol className="border-t hairline">
      {items.map((item, i) => (
        <Reveal
          as="li"
          key={item.title}
          delay={i * 0.05}
          className="group grid gap-2 border-b hairline py-7 transition-transform duration-150 hover:translate-x-1 rtl:hover:-translate-x-1 sm:grid-cols-12 sm:gap-6 sm:py-8"
        >
          <span className="font-mono text-small text-royal sm:col-span-1">
            {String(startIndex + i).padStart(2, '0')}
          </span>
          <h3 className="text-h3 sm:col-span-4">{item.title}</h3>
          <div className="sm:col-span-7">
            <p className="text-copy text-ink">{item.text}</p>
            {item.detail && (
              <p className="mt-2 max-w-measure text-copy text-secondary transition-opacity duration-200 lg:opacity-0 lg:group-hover:opacity-100 lg:group-focus-within:opacity-100">
                {item.detail}
              </p>
            )}
          </div>
        </Reveal>
      ))}
    </ol>
  )
}
