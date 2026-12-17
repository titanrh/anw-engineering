'use client'

import { useEffect, useRef } from 'react'
import { cn } from '@/lib/utils'

type Rod = { x: number; y: number; ring: number; gold: boolean; phase: number }
type Neutron = { x: number; y: number; vx: number; vy: number; life: number }

/** Radial glow sprite, pre-rendered once so each frame is just drawImage. */
function makeSprite(inner: string, mid: string): HTMLCanvasElement {
  const size = 64
  const sprite = document.createElement('canvas')
  sprite.width = size
  sprite.height = size
  const g = sprite.getContext('2d')!
  const grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  grad.addColorStop(0, inner)
  grad.addColorStop(0.3, mid)
  grad.addColorStop(1, 'rgba(0,0,0,0)')
  g.fillStyle = grad
  g.fillRect(0, 0, size, size)
  return sprite
}

/** Hexagonal fuel lattice (axial coordinates), with gold control-rod positions. */
function buildLattice(rings: number): Rod[] {
  const rods: Rod[] = []
  const controlRings = new Set([2, Math.max(3, rings - 3)])
  for (let q = -rings; q <= rings; q++) {
    for (let r = Math.max(-rings, -q - rings); r <= Math.min(rings, -q + rings); r++) {
      const ring = Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r))
      const corner = ring > 0 && [q, r, -q - r].filter((v) => Math.abs(v) === ring).length === 2 && [q, r, -q - r].includes(0)
      rods.push({
        x: Math.sqrt(3) * (q + r / 2),
        y: 1.5 * r,
        ring,
        gold: corner && controlRings.has(ring),
        phase: Math.random() * Math.PI * 2,
      })
    }
  }
  return rods
}

/**
 * Hero reactor core, seen from above at an angle: a hex lattice of fuel
 * positions glowing Cherenkov blue, pulses travelling outward from the
 * centre, gold control-rod positions, and stray neutrons streaking out. The
 * cursor brightens the lattice beneath it; the core turns slowly.
 * Pauses when off screen, in a hidden tab, or when the visitor pauses motion;
 * draws a single still frame under reduced motion. Decorative (aria-hidden).
 */
export function ReactorCanvas({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const finePointer = window.matchMedia('(pointer: fine)').matches
    const blue = makeSprite('rgba(200,230,255,1)', 'rgba(79,139,255,0.55)')
    const gold = makeSprite('rgba(255,232,170,1)', 'rgba(201,162,75,0.5)')
    const rings = window.innerWidth < 768 ? 6 : 8
    const rods = buildLattice(rings)
    const neutrons: Neutron[] = []

    let width = 0
    let height = 0
    let frame = 0
    let running = false
    let visible = true
    let lastSpawn = 0
    let haze: CanvasGradient | null = null // depends only on size: rebuilt on resize
    const pointer = { x: 0, y: 0, tx: 0, ty: 0, active: 0, tActive: 0 }

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = rect.width
      height = rect.height
      canvas.width = Math.max(1, Math.round(width * dpr))
      canvas.height = Math.max(1, Math.round(height * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      haze = null
    }

    const draw = (t: number) => {
      ctx.clearRect(0, 0, width, height)
      if (!width || !height) return

      pointer.x += (pointer.tx - pointer.x) * 0.06
      pointer.y += (pointer.ty - pointer.y) * 0.06
      pointer.active += (pointer.tActive - pointer.active) * 0.05
      if (!finePointer && !reduceMotion) {
        /* No cursor on touch screens: let the light wander on its own. */
        pointer.tx = Math.sin(t * 0.00031) * 0.5
        pointer.ty = Math.cos(t * 0.00023) * 0.4
        pointer.tActive = 0.7
      }

      const cx = width * 0.5
      const cy = height * 0.5
      const radius = Math.min(width, height * 1.5) * 0.44
      const spacing = radius / (rings * 1.62)
      const angle = t * 0.00005 + pointer.x * 0.22
      const tilt = 0.56 + pointer.y * 0.07
      const cos = Math.cos(angle)
      const sin = Math.sin(angle)
      const px = cx + pointer.x * width * 0.45
      const py = cy + pointer.y * height * 0.45
      const sigma = spacing * 4.2

      /* Pool haze. */
      if (!haze) {
        haze = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius * 1.35)
        haze.addColorStop(0, 'rgba(79,139,255,0.22)')
        haze.addColorStop(0.5, 'rgba(79,139,255,0.07)')
        haze.addColorStop(1, 'rgba(4,9,21,0)')
      }
      ctx.fillStyle = haze
      ctx.fillRect(0, 0, width, height)

      /* Vessel walls. */
      ctx.lineWidth = 1
      ctx.strokeStyle = 'rgba(127,170,255,0.28)'
      ctx.beginPath()
      ctx.ellipse(cx, cy, radius * 1.12, radius * 1.12 * tilt, 0, 0, Math.PI * 2)
      ctx.stroke()
      ctx.strokeStyle = 'rgba(127,170,255,0.12)'
      ctx.beginPath()
      ctx.ellipse(cx, cy, radius * 1.26, radius * 1.26 * tilt, 0, 0, Math.PI * 2)
      ctx.stroke()
      ctx.save()
      ctx.strokeStyle = 'rgba(127,231,255,0.35)'
      ctx.setLineDash([2, 10])
      ctx.lineDashOffset = -t * 0.01
      ctx.beginPath()
      ctx.ellipse(cx, cy, radius * 1.19, radius * 1.19 * tilt, 0, 0, Math.PI * 2)
      ctx.stroke()
      ctx.restore()

      ctx.globalCompositeOperation = 'lighter'
      for (const rod of rods) {
        const x = rod.x * spacing
        const y = rod.y * spacing
        const sx = cx + x * cos - y * sin
        const sy = cy + (x * sin + y * cos) * tilt
        const d = rod.ring / rings
        const wave = 0.5 + 0.5 * Math.sin(t * 0.0018 - d * 7)
        const flicker = 0.06 * Math.sin(t * 0.004 + rod.phase)
        const dx = sx - px
        const dy = sy - py
        const boost = Math.exp(-(dx * dx + dy * dy) / (2 * sigma * sigma)) * 0.85 * pointer.active
        const intensity = Math.min(1, 0.18 + 0.5 * wave * (1 - d * 0.55) + flicker + boost)
        const size = spacing * (1.1 + intensity * 2.1)
        ctx.globalAlpha = Math.max(0, intensity * 0.85)
        ctx.drawImage(rod.gold ? gold : blue, sx - size / 2, sy - (size * tilt) / 2, size, size * tilt)
        ctx.globalAlpha = Math.min(1, 0.25 + intensity * 0.75)
        ctx.fillStyle = rod.gold ? '#F3D58C' : '#DCEBFF'
        ctx.beginPath()
        ctx.ellipse(sx, sy, spacing * 0.16, spacing * 0.16 * tilt, 0, 0, Math.PI * 2)
        ctx.fill()
      }

      /* Neutrons: short-lived streaks leaving the core. */
      if (!reduceMotion && t - lastSpawn > 420 && neutrons.length < 10) {
        lastSpawn = t
        const a = Math.random() * Math.PI * 2
        const speed = 0.9 + Math.random() * 1.6
        neutrons.push({ x: 0, y: 0, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, life: 1 })
      }
      ctx.lineCap = 'round'
      for (let i = neutrons.length - 1; i >= 0; i--) {
        const n = neutrons[i]
        n.x += n.vx
        n.y += n.vy
        n.life -= 0.006
        const hx = cx + n.x
        const hy = cy + n.y * tilt
        const tx = cx + (n.x - n.vx * 14)
        const ty = cy + (n.y - n.vy * 14) * tilt
        const trail = ctx.createLinearGradient(tx, ty, hx, hy)
        trail.addColorStop(0, 'rgba(127,231,255,0)')
        trail.addColorStop(1, `rgba(190,245,255,${Math.max(0, n.life) * 0.9})`)
        ctx.globalAlpha = 1
        ctx.strokeStyle = trail
        ctx.lineWidth = 1.4
        ctx.beginPath()
        ctx.moveTo(tx, ty)
        ctx.lineTo(hx, hy)
        ctx.stroke()
        if (n.life <= 0 || Math.hypot(n.x, n.y) > radius * 1.5) neutrons.splice(i, 1)
      }
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'
    }

    const loop = (t: number) => {
      draw(t)
      frame = window.requestAnimationFrame(loop)
    }

    const shouldRun = () =>
      !reduceMotion && visible && document.visibilityState === 'visible' && document.documentElement.dataset.motion !== 'paused'

    const update = () => {
      const next = shouldRun()
      if (next && !running) {
        running = true
        frame = window.requestAnimationFrame(loop)
      } else if (!next && running) {
        running = false
        window.cancelAnimationFrame(frame)
      }
    }

    resize()
    draw(2600)

    const ro = new ResizeObserver(() => {
      resize()
      if (!running) draw(2600)
    })
    ro.observe(canvas)

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      update()
    })
    io.observe(canvas)

    const mo = new MutationObserver(update)
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-motion'] })
    document.addEventListener('visibilitychange', update)

    const onPointer = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      const inside =
        event.clientX >= rect.left && event.clientX <= rect.right && event.clientY >= rect.top && event.clientY <= rect.bottom
      pointer.tx = ((event.clientX - rect.left) / rect.width - 0.5) * 2
      pointer.ty = ((event.clientY - rect.top) / rect.height - 0.5) * 2
      pointer.tActive = inside ? 1 : 0.25
    }
    if (finePointer) window.addEventListener('pointermove', onPointer, { passive: true })

    update()

    return () => {
      running = false
      window.cancelAnimationFrame(frame)
      ro.disconnect()
      io.disconnect()
      mo.disconnect()
      document.removeEventListener('visibilitychange', update)
      window.removeEventListener('pointermove', onPointer)
    }
  }, [])

  return <canvas ref={canvasRef} aria-hidden className={cn('block h-full w-full', className)} />
}
