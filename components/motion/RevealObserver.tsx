'use client'

import { useEffect } from 'react'

const REVEALED = 'data-revealed'

/**
 * Watches every `[data-reveal]` element and marks it `data-revealed` once it
 * enters the viewport. On first run it marks whatever is already visible, then
 * sets `data-reveal-ready` on <html> — only from then on do styles hide
 * unrevealed elements, so nothing on screen ever blinks out. New elements
 * added by client navigation are picked up by a MutationObserver.
 */
export function RevealObserver() {
  useEffect(() => {
    const root = document.documentElement
    const reveal = (el: Element) => el.setAttribute(REVEALED, '')

    if (!('IntersectionObserver' in window)) {
      document.querySelectorAll('[data-reveal]').forEach(reveal)
      return
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          reveal(entry.target)
          io.unobserve(entry.target)
        }
      },
      { rootMargin: '0px 0px -10% 0px', threshold: 0 }
    )

    const track = (el: Element) => {
      if (!el.hasAttribute(REVEALED)) io.observe(el)
    }

    if (!root.hasAttribute('data-reveal-ready')) {
      const viewportHeight = window.innerHeight
      document.querySelectorAll('[data-reveal]').forEach((el) => {
        const rect = el.getBoundingClientRect()
        if (rect.top < viewportHeight && rect.bottom > 0) reveal(el)
      })
      root.setAttribute('data-reveal-ready', '')
    }
    document.querySelectorAll('[data-reveal]').forEach(track)

    const mutations = new MutationObserver((records) => {
      for (const record of records) {
        record.addedNodes.forEach((node) => {
          if (!(node instanceof Element)) return
          if (node.matches('[data-reveal]')) track(node)
          node.querySelectorAll('[data-reveal]').forEach(track)
        })
        /* Pages left behind by client navigation: stop watching them. */
        record.removedNodes.forEach((node) => {
          if (!(node instanceof Element)) return
          if (node.matches('[data-reveal]')) io.unobserve(node)
          node.querySelectorAll('[data-reveal]').forEach((el) => io.unobserve(el))
        })
      }
    })
    mutations.observe(document.body, { childList: true, subtree: true })

    return () => {
      io.disconnect()
      mutations.disconnect()
    }
  }, [])

  return null
}
