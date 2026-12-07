'use client'

import { useRef, useState } from 'react'
import { motion, useReducedMotion, useScroll, useSpring } from 'framer-motion'
import { cn } from '@/lib/utils'
import { Reveal } from './Reveal'

export type TimelineStep = {
  title: string
  text: string
  deliverables?: string[]
  role?: string
  deliverablesLabel?: string
  deliverablesList?: string
  note?: string
}

/**
 * Preview variant (home): a clean horizontal hairline with small solid
 * dots; the line fills as you scroll. Labels sit below each dot.
 * On mobile it becomes a vertical hairline with dots.
 */
export function TimelinePreview({ steps, ariaLabel }: { steps: TimelineStep[]; ariaLabel: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const reduceMotion = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.45'] })
  const scaleX = useSpring(scrollYProgress, { stiffness: 60, damping: 20 })

  return (
    <div ref={ref} className="relative">
      {/* Desktop: horizontal hairline + fill */}
      <div className="absolute inset-x-0 top-[5px] hidden h-px bg-navy/15 lg:block" aria-hidden />
      <motion.div
        style={{ scaleX: reduceMotion ? 1 : scaleX }}
        className="absolute inset-x-0 top-[5px] hidden h-px origin-left bg-royal rtl:origin-right lg:block"
        aria-hidden
      />
      <ol className="hidden grid-cols-6 gap-6 lg:grid" aria-label={ariaLabel}>
        {steps.map((step, i) => (
          <Reveal as="li" key={step.title} delay={i * 0.06}>
            <span className="block h-[11px] w-[11px] rounded-full bg-navy" aria-hidden />
            <p className="mt-4 font-mono text-small text-royal">{String(i + 1).padStart(2, '0')}</p>
            <h3 className="mt-2 text-copy font-medium leading-snug text-navy">{step.title}</h3>
          </Reveal>
        ))}
      </ol>

      {/* Mobile: vertical hairline + dots */}
      <ol className="relative space-y-8 border-s hairline ps-8 lg:hidden" aria-label={ariaLabel}>
        {steps.map((step, i) => (
          <Reveal as="li" key={step.title} delay={i * 0.05} className="relative">
            <span
              className="absolute -start-[37px] top-1.5 h-[11px] w-[11px] rounded-full bg-navy"
              aria-hidden
            />
            <p className="font-mono text-small text-royal">{String(i + 1).padStart(2, '0')}</p>
            <h3 className="mt-1 text-copy font-medium leading-snug text-navy">{step.title}</h3>
          </Reveal>
        ))}
      </ol>
    </div>
  )
}

/**
 * Interactive variant (How we work): clickable dots on a hairline;
 * the selected stage's detail appears below in a two-column layout.
 * Fully keyboard accessible (real buttons).
 */
export function TimelineInteractive({
  steps,
  labels,
}: {
  steps: TimelineStep[]
  labels: { stages: string; stage: string; deliverables: string }
}) {
  const [active, setActive] = useState(0)
  const step = steps[active]

  return (
    <div>
      <div className="relative">
        <span className="absolute inset-x-0 top-[5px] h-px bg-navy/15" aria-hidden />
        <ol className="relative flex justify-between" aria-label={labels.stages}>
          {steps.map((s, i) => (
            <li key={s.title} className="relative">
              <button
                type="button"
                onClick={() => setActive(i)}
                aria-current={i === active ? 'step' : undefined}
                aria-label={`${i + 1}. ${s.title}`}
                className={cn(
                  'relative block h-[11px] w-[11px] rounded-full transition-colors duration-150',
                  'after:absolute after:-inset-[17px] after:content-[""]',
                  i === active ? 'bg-royal' : 'bg-navy/40 hover:bg-navy'
                )}
              />
              <span
                className={cn(
                  'mt-3 hidden font-mono text-small sm:block',
                  i === active ? 'text-royal' : 'text-secondary'
                )}
              >
                {String(i + 1).padStart(2, '0')}
              </span>
            </li>
          ))}
        </ol>
      </div>

      <div key={active} className="mt-10 grid gap-8 border-t hairline pt-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p className="font-mono text-small uppercase text-royal">
            {labels.stage} {String(active + 1).padStart(2, '0')}
          </p>
          <h2 className="mt-3 text-h3 text-navy">{step.title}</h2>
          <p className="mt-4 max-w-measure text-copy text-secondary">{step.text}</p>
          {step.role && <p className="mt-4 max-w-measure text-copy text-ink">{step.role}</p>}
          {step.deliverablesLabel && step.deliverablesList && (
            <p className="mt-4 max-w-measure text-copy text-ink">
              <strong className="font-semibold text-navy">{step.deliverablesLabel}</strong>{' '}
              {step.deliverablesList}
            </p>
          )}
          {step.note && <p className="mt-3 max-w-measure text-copy text-secondary">{step.note}</p>}
        </div>
        {step.deliverables && step.deliverables.length > 0 && (
          <div className="lg:col-span-5">
            <p className="font-mono text-small uppercase text-secondary">{labels.deliverables}</p>
            <ul className="mt-4 space-y-2.5">
              {step.deliverables.map((d) => (
                <li key={d} className="flex items-baseline gap-3 text-copy text-ink">
                  <span className="h-1.5 w-1.5 shrink-0 translate-y-[-2px] rounded-full bg-royal" aria-hidden />
                  {d}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  )
}
