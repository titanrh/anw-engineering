'use client'

import { motion, useScroll, useSpring } from 'framer-motion'

/** Thin Cherenkov line across the top that fills as the page is read. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 })

  return (
    <motion.div
      aria-hidden
      style={{ scaleX }}
      className="pointer-events-none fixed inset-x-0 top-0 z-[61] h-[2px] origin-left bg-gradient-to-r from-glow via-ion to-gold rtl:origin-right rtl:bg-gradient-to-l"
    />
  )
}
