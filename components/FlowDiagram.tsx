import { Reveal } from './Reveal'

export type FlowNode = { title: string; text: string }

/**
 * Dedicated Engineering Centre flow — a line diagram, not a card strip:
 * 1px navy strokes, mono labels, no fills. The steering committee sits
 * above the flow, joined by a dashed hairline. Stacks vertically on mobile.
 */
export function FlowDiagram({
  nodes,
  topNode,
}: {
  nodes: FlowNode[]
  topNode?: FlowNode
}) {
  return (
    <div>
      {topNode && (
        <Reveal className="mx-auto mb-0 max-w-sm text-center">
          <div className="border hairline px-6 py-5">
            <p className="font-mono text-small uppercase text-navy">{topNode.title}</p>
            <p className="mt-2 text-copy leading-relaxed text-secondary">{topNode.text}</p>
          </div>
          <div className="mx-auto h-10 w-px border-l border-dashed border-navy/30" aria-hidden />
        </Reveal>
      )}

      <ol className="grid gap-0 lg:grid-cols-5">
        {nodes.map((node, i) => (
          <Reveal
            as="li"
            key={`${node.title}-${i}`}
            delay={i * 0.07}
            className="relative border hairline px-5 py-6 lg:mx-2"
          >
            <p className="font-mono text-small uppercase text-royal">{String(i + 1).padStart(2, '0')}</p>
            <p className="mt-3 font-mono text-small font-medium uppercase leading-snug tracking-wide text-navy">
              {node.title}
            </p>
            <p className="mt-2 text-copy leading-relaxed text-secondary">{node.text}</p>
            {i < nodes.length - 1 && (
              <span
                className="absolute left-1/2 top-full z-10 -translate-x-1/2 lg:left-full lg:top-1/2 lg:-translate-y-1/2 lg:translate-x-0 rtl:lg:left-auto rtl:lg:right-full"
                aria-hidden
              >
                <svg width="18" height="18" viewBox="0 0 18 18" className="rotate-90 lg:rotate-0 rtl:lg:rotate-180">
                  <path d="M1 9h14M11 4l5 5-5 5" fill="none" stroke="#1A3A8A" strokeWidth="1" />
                </svg>
              </span>
            )}
          </Reveal>
        ))}
      </ol>
    </div>
  )
}
