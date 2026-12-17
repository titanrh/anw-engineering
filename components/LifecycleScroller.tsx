'use client'

import { useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring } from 'framer-motion'
import { cn, pad2 as pad } from '@/lib/utils'
import { Reveal } from './Reveal'
import type { TimelineStep } from './Timeline'

/** "Feasibility note; Assumptions; Baseline schedule." → three items. */
function splitDeliverables(text: string): string[] {
  return text
    .split(/[;؛]\s*/)
    .map((part) => part.trim().replace(/[.。]$/, ''))
    .filter(Boolean)
}

/**
 * The six-stage lifecycle as a pinned, scroll-driven sequence (desktop):
 * scrolling advances a glowing line through the stages and swaps the stage
 * in focus. Phones and reduced motion get a vertical list instead; both
 * render on the server, CSS picks one.
 */
export function LifecycleScroller({
  steps,
  ariaLabel,
  stageLabel,
}: {
  steps: TimelineStep[]
  ariaLabel: string
  stageLabel: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const reduceMotion = useReducedMotion()
  const [active, setActive] = useState(0)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const progress = useSpring(scrollYProgress, { stiffness: 110, damping: 26, restDelta: 0.001 })

  useMotionValueEvent(scrollYProgress, 'change', (value) => {
    const next = Math.min(steps.length - 1, Math.max(0, Math.floor(value * steps.length)))
    setActive((current) => (current === next ? current : next))
  })

  const step = steps[active]
  const total = pad(steps.length)

  return (
    <>
      {/* Desktop: pinned scroller */}
      <div
        ref={ref}
        aria-hidden
        className={cn('relative', reduceMotion ? 'hidden' : 'hidden lg:block')}
        style={{ height: `${steps.length * 70 + 40}vh` }}
      >
        <div className="sticky top-0 flex h-[100svh] flex-col justify-center pt-16">
          {/* Visual only: the list below carries the content for assistive tech. */}
          <div className="relative grid min-h-[22rem] grid-cols-12 items-center gap-8">
            <span
              aria-hidden
              className="text-outline pointer-events-none absolute -top-10 end-0 select-none font-display wider text-[clamp(10rem,20vw,19rem)] font-bold leading-none"
            >
              {pad(active + 1)}
            </span>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={active}
                initial={{ opacity: 0, y: 28, filter: 'blur(8px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -20, filter: 'blur(8px)' }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="relative col-span-8"
              >
                <p className="font-mono text-small text-accent">
                  {stageLabel} {pad(active + 1)} / {total}
                </p>
                <h3 className="mt-4 max-w-[18ch] font-display wide text-[clamp(2.25rem,4vw,3.75rem)] font-semibold leading-[1.02] tracking-[-0.03em] text-fg">
                  {step.title}
                </h3>
                <ul className="mt-8 flex flex-wrap gap-2.5">
                  {splitDeliverables(step.text).map((item) => (
                    <li key={item} className="rounded-full border border-line bg-fg/[0.04] px-4 py-2 text-small text-fg-body">
                      {item}
                    </li>
                  ))}
                </ul>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Rail */}
          <div className="relative mt-16">
            <div aria-hidden className="absolute inset-x-0 top-[7px] h-px bg-line" />
            <motion.div
              aria-hidden
              style={{ scaleX: progress }}
              className="absolute inset-x-0 top-[6px] h-[3px] origin-left rounded-full bg-gradient-to-r from-glow via-ion to-gold shadow-[0_0_18px_rgba(127,231,255,0.7)] rtl:origin-right rtl:bg-gradient-to-l"
            />
            <ol className="relative grid grid-cols-6 gap-6">
              {steps.map((s, i) => {
                const state = i < active ? 'done' : i === active ? 'active' : 'next'
                return (
                  <li key={s.title}>
                    <span
                      aria-hidden
                      className={cn(
                        'relative block h-4 w-4 rounded-full border transition-all duration-500',
                        state === 'active' && 'scale-125 border-ion bg-ion shadow-node',
                        state === 'done' && 'border-glow bg-glow',
                        state === 'next' && 'border-line bg-surface'
                      )}
                    />
                    <p className={cn('mt-5 font-mono text-micro transition-colors duration-300', state === 'next' ? 'text-fg-subtle' : 'text-accent')}>
                      {pad(i + 1)}
                    </p>
                    <p
                      className={cn(
                        'mt-1.5 text-small leading-snug transition-colors duration-300',
                        state === 'active' ? 'text-fg' : state === 'done' ? 'text-fg-muted' : 'text-fg-subtle'
                      )}
                    >
                      {s.title}
                    </p>
                  </li>
                )
              })}
            </ol>
          </div>
        </div>
      </div>

      {/* Phones and reduced motion: vertical list. On desktop it stays in the
          accessibility tree (sr-only) so every stage remains readable. */}
      <ol aria-label={ariaLabel} className={cn('relative border-s border-line ps-8', !reduceMotion && 'lg:sr-only')}>
        {steps.map((s, i) => (
          <Reveal as="li" key={s.title} delay={0.05} className="relative pb-12 last:pb-0">
            <span
              aria-hidden
              className="absolute -start-[41px] top-1 h-4 w-4 rounded-full border border-ion bg-void shadow-[0_0_14px_rgba(127,231,255,0.7)]"
            />
            <p className="font-mono text-small text-accent">
              {stageLabel} {pad(i + 1)} / {total}
            </p>
            <h3 className="mt-2 font-display wide text-h3 text-fg">{s.title}</h3>
            <ul className="mt-4 flex flex-wrap gap-2">
              {splitDeliverables(s.text).map((item) => (
                <li key={item} className="rounded-full border border-line px-3.5 py-1.5 text-small text-fg-body">
                  {item}
                </li>
              ))}
            </ul>
          </Reveal>
        ))}
      </ol>
    </>
  )
}
