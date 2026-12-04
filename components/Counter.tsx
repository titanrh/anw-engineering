'use client'

import { useEffect, useRef } from 'react'
import { useInView, useMotionValue, useReducedMotion, useSpring } from 'framer-motion'

/** Animated number counter — counts up once, when scrolled into view. */
export function Counter({ value, suffix = '' }: { value: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, margin: '-40px' })
  const reduceMotion = useReducedMotion()
  const mv = useMotionValue(0)
  const spring = useSpring(mv, { duration: 1400, bounce: 0 })

  useEffect(() => {
    if (!inView) return
    if (reduceMotion) {
      if (ref.current) ref.current.textContent = `${value}${suffix}`
      return
    }
    mv.set(value)
  }, [inView, value, mv, reduceMotion, suffix])

  useEffect(() => {
    if (!inView || reduceMotion) return
    const unsubscribe = spring.on('change', (v) => {
      if (ref.current) ref.current.textContent = `${Math.round(v)}${suffix}`
    })
    return unsubscribe
  }, [inView, reduceMotion, spring, suffix])

  /* Render the real value on the server (and without JS); animation only
     replaces it once the figure scrolls into view on the client. */
  return <span ref={ref}>{value}{suffix}</span>
}
