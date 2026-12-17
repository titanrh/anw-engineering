'use client'

import { useEffect, useState } from 'react'

let hasNavigated = false

/**
 * A dark shutter that lifts off the new page after a client-side navigation.
 * Never shown on the first load, under reduced motion, or when paused.
 */
export function PageCurtain() {
  const [show] = useState(
    () =>
      hasNavigated &&
      typeof window !== 'undefined' &&
      document.documentElement.dataset.motion !== 'paused' &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )

  useEffect(() => {
    hasNavigated = true
  }, [])

  return show ? <div className="page-curtain" aria-hidden /> : null
}
