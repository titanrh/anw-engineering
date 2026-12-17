'use client'

import { useEffect } from 'react'

/**
 * One delegated pointer listener for the whole site (fine pointers only, never
 * under reduced motion or when the visitor paused animations):
 *  - [data-spotlight] gets --mx / --my (px) for a light that follows the cursor
 *  - [data-tilt] gets --rx / --ry (deg) for a gentle 3D tilt
 *  - [data-magnetic] gets --mag-x / --mag-y (px) to lean toward the cursor
 */
export function PointerEffects() {
  useEffect(() => {
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)')
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (!finePointer.matches || reducedMotion.matches) return

    let frame = 0
    let lastEvent: PointerEvent | null = null
    let tiltEl: HTMLElement | null = null
    let magneticEl: HTMLElement | null = null

    const clear = (el: HTMLElement | null, props: string[]) => {
      if (!el) return
      for (const prop of props) el.style.removeProperty(prop)
    }

    const run = () => {
      frame = 0
      const event = lastEvent
      if (!event) return
      const target = event.target instanceof Element ? event.target : null
      const paused = document.documentElement.dataset.motion === 'paused'

      const spot = target?.closest<HTMLElement>('[data-spotlight]')
      if (spot) {
        const rect = spot.getBoundingClientRect()
        spot.style.setProperty('--mx', `${event.clientX - rect.left}px`)
        spot.style.setProperty('--my', `${event.clientY - rect.top}px`)
      }

      const tilt = paused ? null : target?.closest<HTMLElement>('[data-tilt]') ?? null
      if (tiltEl && tiltEl !== tilt) clear(tiltEl, ['--rx', '--ry'])
      tiltEl = tilt
      if (tilt) {
        const rect = tilt.getBoundingClientRect()
        const x = (event.clientX - rect.left) / rect.width - 0.5
        const y = (event.clientY - rect.top) / rect.height - 0.5
        tilt.style.setProperty('--ry', `${(x * 7).toFixed(2)}deg`)
        tilt.style.setProperty('--rx', `${(-y * 7).toFixed(2)}deg`)
      }

      const magnetic = paused ? null : target?.closest<HTMLElement>('[data-magnetic]') ?? null
      if (magneticEl && magneticEl !== magnetic) clear(magneticEl, ['--mag-x', '--mag-y'])
      magneticEl = magnetic
      if (magnetic) {
        const rect = magnetic.getBoundingClientRect()
        const dx = event.clientX - (rect.left + rect.width / 2)
        const dy = event.clientY - (rect.top + rect.height / 2)
        magnetic.style.setProperty('--mag-x', `${(dx * 0.22).toFixed(1)}px`)
        magnetic.style.setProperty('--mag-y', `${(dy * 0.3).toFixed(1)}px`)
      }
    }

    const onMove = (event: PointerEvent) => {
      lastEvent = event
      if (!frame) frame = window.requestAnimationFrame(run)
    }

    const onLeave = () => {
      clear(tiltEl, ['--rx', '--ry'])
      clear(magneticEl, ['--mag-x', '--mag-y'])
      tiltEl = null
      magneticEl = null
    }

    document.addEventListener('pointermove', onMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)
    return () => {
      window.cancelAnimationFrame(frame)
      document.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('pointerleave', onLeave)
      onLeave()
    }
  }, [])

  return null
}
