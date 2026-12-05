import { Reveal } from './Reveal'

/**
 * Real table: hairline rows, sticky header, no zebra striping.
 * On mobile it collapses into clean stacked rows.
 */
export function DataTable({
  columns,
  rows,
  caption,
}: {
  columns: string[]
  rows: string[][]
  caption?: string
}) {
  return (
    <Reveal>
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full border-collapse text-start">
          {caption && <caption className="sr-only">{caption}</caption>}
          <thead>
            <tr className="border-b border-navy/25">
              {columns.map((col) => (
                <th
                  key={col}
                  scope="col"
                  className="sticky top-0 bg-paper px-4 py-3 font-mono text-small uppercase text-secondary first:ps-0"
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i} className="border-b hairline transition-colors duration-150 hover:bg-mist">
                {row.map((cell, j) => (
                  <td
                    key={j}
                    className={
                      j === 0
                        ? 'px-4 py-5 align-top font-medium text-navy first:ps-0'
                        : 'px-4 py-5 align-top leading-relaxed text-copy'
                    }
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="border-t hairline md:hidden">
        {rows.map((row, i) => (
          <div key={i} className="border-b hairline py-6">
            {row.map((cell, j) => (
              <p key={j} className={j === 0 ? 'font-medium text-navy' : 'mt-3 text-copy'}>
                {j > 0 && (
                  <span className="mb-1 block font-mono text-small uppercase text-secondary">
                    {columns[j]}
                  </span>
                )}
                {cell}
              </p>
            ))}
          </div>
        ))}
      </div>
    </Reveal>
  )
}
