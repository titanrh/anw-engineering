import { Reveal } from './Reveal'

export type FlowNode = { title: string; text: string }

/**
 * Dedicated engineering centre flow: the steering committee sits above the
 * work-order flow, joined by a dashed riser. Each hand-off is a conductor
 * with a pulse of light running along it. Stacks vertically on phones.
 */
export function FlowDiagram({ nodes, topNode }: { nodes: FlowNode[]; topNode?: FlowNode }) {
  return (
    <div>
      {topNode && (
        <Reveal variant="scale" className="mx-auto max-w-md text-center">
          <div className="glass rounded-panel border border-gold/40 px-7 py-6 shadow-[0_0_60px_-20px_rgba(201,162,75,0.6)]">
            <p className="font-display wide text-copy font-semibold text-fg">{topNode.title}</p>
            <p className="mt-2 text-copy text-fg-muted">{topNode.text}</p>
          </div>
          <div aria-hidden className="mx-auto h-12 w-px border-s border-dashed border-gold/50" />
        </Reveal>
      )}

      <ol className="grid gap-10 lg:grid-cols-5 lg:gap-4">
        {nodes.map((node, i) => (
          <Reveal as="li" key={`${node.title}-${i}`} delay={i * 0.09} variant="up" className="relative">
            <article data-spotlight="" className="panel h-full p-6">
              <span className="grid h-9 w-9 place-items-center rounded-full border border-accent/50 font-mono text-small text-accent">
                {i + 1}
              </span>
              <h3 className="mt-5 font-display text-copy font-semibold leading-snug text-fg">{node.title}</h3>
              <p className="mt-2 text-small leading-relaxed text-fg-muted">{node.text}</p>
            </article>
            {i < nodes.length - 1 && (
              <span
                aria-hidden
                data-loop=""
                className="flow-link absolute start-1/2 top-full h-10 w-px lg:start-full lg:top-1/2 lg:h-px lg:w-4"
              />
            )}
          </Reveal>
        ))}
      </ol>
    </div>
  )
}
