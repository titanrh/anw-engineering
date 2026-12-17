'use client'

import { MotionConfig } from 'framer-motion'
import type { ReactNode } from 'react'

/** Framer Motion follows the visitor's reduced-motion preference site-wide. */
export function MotionRoot({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>
}
