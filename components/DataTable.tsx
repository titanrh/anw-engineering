import { Reveal } from './Reveal'

/**
 * Real table on wide screens (hairline rows, sticky header, a light sweep
 * on the hovered row); stacked label/value rows on phones.
 */
export function DataTable({ columns, rows, caption }: { columns: string[]; rows: string[][]; caption?: string }) {
  return (
    <Reveal>
      <div className="hidden overflow-x-auto rounded-panel border border-line bg-surface-raised md:block">
        <table className="w-full border-collapse text-start">
          {caption && <caption className="sr-only">{caption}</caption>}
          <thead>
            <tr className="border-b border-line">
              {columns.map((col) => (
                <th
                  key={col}
                  scope="col"
                  className="sticky top-0 bg-surface-raised px-6 py-4 text-start text-small font-semibold text-fg-muted"
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i} className="border-b border-line transition-colors duration-200 last:border-b-0 hover:bg-accent/[0.05]">
                {row.map((cell, j) =>
                  j === 0 ? (
                    <th key={j} scope="row" className="px-6 py-5 text-start align-top text-copy font-semibold text-fg">
                      {cell}
                    </th>
                  ) : (
                    <td key={j} className="px-6 py-5 align-top text-copy leading-relaxed text-fg-body">
                      {cell}
                    </td>
                  )
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="space-y-4 md:hidden">
        {rows.map((row, i) => (
          <div key={i} className="panel p-6">
            {row.map((cell, j) => (
              <p key={j} className={j === 0 ? 'font-semibold text-fg' : 'mt-4 text-copy text-fg-body'}>
                {j > 0 && <span className="mb-1 block text-small font-medium text-fg-muted">{columns[j]}</span>}
                {cell}
              </p>
            ))}
          </div>
        ))}
      </div>
    </Reveal>
  )
}
