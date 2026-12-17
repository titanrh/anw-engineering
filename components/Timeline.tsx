'use client'

import { useRef, useState, type KeyboardEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { cn, pad2 } from '@/lib/utils'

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
 * How we work: a rail of six stage buttons. The rail fills up to the
 * selected stage and the stage's detail slides in below. Real buttons;
 * left/right arrows (mirrored in Arabic), Home and End move between stages.
 */
export function TimelineInteractive({
  steps,
  labels,
}: {
  steps: TimelineStep[]
  labels: { stages: string; stage: string; deliverables: string }
}) {
  const [active, setActive] = useState(0)
  const buttons = useRef<(HTMLButtonElement | null)[]>([])
  const step = steps[active]
  const last = steps.length - 1
  const fill = last > 0 ? active / last : 1

  function select(index: number) {
    const next = Math.max(0, Math.min(last, index))
    setActive(next)
    buttons.current[next]?.focus()
  }

  function onKeyDown(event: KeyboardEvent<HTMLOListElement>) {
    const rtl = document.documentElement.dir === 'rtl'
    const forward = rtl ? 'ArrowLeft' : 'ArrowRight'
    const back = rtl ? 'ArrowRight' : 'ArrowLeft'
    if (event.key === forward) select(active + 1)
    else if (event.key === back) select(active - 1)
    else if (event.key === 'Home') select(0)
    else if (event.key === 'End') select(last)
    else return
    event.preventDefault()
  }

  return (
    <div>
      <div className="relative">
        <span aria-hidden className="absolute inset-x-0 top-[9px] h-px bg-line" />
        <span
          aria-hidden
          className="absolute inset-x-0 top-[9px] h-px origin-left bg-gradient-to-r from-glow to-ion transition-transform duration-700 ease-out rtl:origin-right rtl:bg-gradient-to-l"
          style={{ transform: `scaleX(${fill})` }}
        />
        <ol className="relative grid grid-cols-6 gap-2" aria-label={labels.stages} onKeyDown={onKeyDown}>
          {steps.map((s, i) => {
            const state = i === active ? 'active' : i < active ? 'done' : 'todo'
            return (
              <li key={s.title} className="min-w-0">
                <button
                  ref={(el) => {
                    buttons.current[i] = el
                  }}
                  type="button"
                  onClick={() => setActive(i)}
                  aria-current={i === active ? 'step' : undefined}
                  className="group flex min-h-[44px] w-full flex-col items-start gap-4 text-start"
                >
                  <span
                    aria-hidden
                    className={cn(
                      'relative grid h-[19px] w-[19px] place-items-center rounded-full border transition-all duration-500',
                      state === 'active' && 'border-ion bg-ion shadow-node',
                      state === 'done' && 'border-glow bg-glow',
                      state === 'todo' && 'border-fg/30 bg-surface group-hover:border-fg/70'
                    )}
                  />
                  <span aria-hidden className="hidden font-mono text-micro text-fg-muted sm:block">{pad2(i + 1)}</span>
                  <span
                    className={cn(
                      'hidden text-small font-medium leading-snug transition-colors md:block',
                      i === active ? 'text-fg' : 'text-fg-muted group-hover:text-fg'
                    )}
                  >
                    {s.title}
                  </span>
                  <span className="sr-only md:hidden">{`${i + 1}. ${s.title}`}</span>
                </button>
              </li>
            )
          })}
        </ol>
      </div>

      <div className="mt-12 border-t border-line pt-12">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={active}
            initial={{ opacity: 0, y: 24, filter: 'blur(6px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -12, filter: 'blur(4px)' }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="grid gap-10 lg:grid-cols-12"
          >
            <div className="relative lg:col-span-7">
              <p className="font-mono text-small text-accent">
                {labels.stage} {pad2(active + 1)} / {pad2(steps.length)}
              </p>
              <h2 className="mt-4 font-display wide text-h2 text-fg">{step.title}</h2>
              <p className="mt-6 max-w-measure text-lead text-fg-body">{step.text}</p>
              {step.role && <p className="mt-5 max-w-measure text-copy text-fg-body">{step.role}</p>}
              {step.deliverablesLabel && step.deliverablesList && (
                <p className="mt-5 max-w-measure text-copy text-fg-muted">
                  <strong className="font-semibold text-fg">{step.deliverablesLabel}</strong> {step.deliverablesList}
                </p>
              )}
              {step.note && <p className="mt-4 max-w-measure text-copy text-fg-muted">{step.note}</p>}
            </div>
            {step.deliverables && step.deliverables.length > 0 && (
              <div className="panel p-7 lg:col-span-5 lg:p-9">
                <p className="text-small font-medium text-fg-muted">{labels.deliverables}</p>
                <ul className="mt-6 space-y-4">
                  {step.deliverables.map((d, i) => (
                    <motion.li
                      key={d}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.15 + i * 0.06, duration: 0.4 }}
                      className="flex items-baseline gap-3 text-copy text-fg-body"
                    >
                      <span aria-hidden className="h-1.5 w-1.5 shrink-0 translate-y-[-2px] rounded-full bg-ion shadow-[0_0_8px_rgba(127,231,255,0.9)]" />
                      {d}
                    </motion.li>
                  ))}
                </ul>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}
