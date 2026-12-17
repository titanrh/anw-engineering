'use client'

import { useEffect, useState } from 'react'
import { Pause, Play } from 'lucide-react'
import { cn } from '@/lib/utils'
import { MOTION_EVENT as EVENT, MOTION_STORAGE_KEY as STORAGE_KEY } from './motion-pref'

function readPaused() {
  return document.documentElement.dataset.motion === 'paused'
}

/**
 * Pauses every looping animation on the site (marquee, reactor canvas, glows)
 * — WCAG 2.2.2. The choice is stored and shared by every toggle on the page.
 */
export function MotionToggle({
  pauseLabel,
  playLabel,
  className,
}: {
  pauseLabel: string
  playLabel: string
  className?: string
}) {
  const [paused, setPaused] = useState(false)

  /* The stored choice is applied before first paint by motionBootScript
     (app/[lang]/layout.tsx); here the button only mirrors it. */
  useEffect(() => {
    setPaused(readPaused())
    const sync = () => setPaused(readPaused())
    window.addEventListener(EVENT, sync)
    return () => window.removeEventListener(EVENT, sync)
  }, [])

  const toggle = () => {
    const next = !readPaused()
    if (next) document.documentElement.dataset.motion = 'paused'
    else delete document.documentElement.dataset.motion
    try {
      localStorage.setItem(STORAGE_KEY, next ? 'paused' : 'playing')
    } catch {
      /* ignore */
    }
    window.dispatchEvent(new Event(EVENT))
  }

  const Icon = paused ? Play : Pause
  return (
    <button
      type="button"
      data-motion-toggle=""
      onClick={toggle}
      className={cn(
        'inline-flex min-h-[44px] items-center gap-2 rounded-full text-small text-fg-muted transition-colors duration-200 hover:text-fg',
        className
      )}
    >
      <span className="grid h-8 w-8 place-items-center rounded-full border border-line">
        <Icon size={13} aria-hidden />
      </span>
      {paused ? playLabel : pauseLabel}
    </button>
  )
}
