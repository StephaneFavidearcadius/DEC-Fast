'use client'

import { gsap } from 'gsap'
import { usePathname } from 'next/navigation'
import { useEffect, useLayoutEffect } from 'react'

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect

const TARGET_SELECTOR = 'main h1, main h2, main h3, main p, main [data-reveal]'
const BLOCK_SELECTOR = '[data-reveal]'
const EXCLUDED_SELECTOR = [
  '[role="alert"]',
  '[role="alertdialog"]',
  '[role="dialog"]',
  '[role="menu"]',
  '[role="listbox"]',
  '[role="tooltip"]',
  '[aria-modal="true"]',
  '[aria-live]',
  '[data-ui-sdk-announcer]',
  '[data-reveal-skip]',
].join(', ')

function collectCandidates(root: ParentNode): HTMLElement[] {
  const result: HTMLElement[] = []
  const seen = new Set<HTMLElement>()
  for (const node of Array.from(root.querySelectorAll<HTMLElement>(TARGET_SELECTOR))) {
    if (seen.has(node)) continue
    if (node.closest(EXCLUDED_SELECTOR)) continue
    const isBlock = node.matches(BLOCK_SELECTOR)
    if (!isBlock && node.closest(BLOCK_SELECTOR)) continue
    seen.add(node)
    result.push(node)
  }
  return result
}

/**
 * Révèle progressivement les titres, paragraphes et blocs marqués `data-reveal`
 * à leur entrée dans le viewport. Sans JavaScript ou si l'utilisateur préfère
 * réduire les animations, le contenu reste immédiatement visible.
 */
export function RevealMotion() {
  const pathname = usePathname()

  useIsomorphicLayoutEffect(() => {
    if (typeof window === 'undefined') return
    if (typeof IntersectionObserver === 'undefined') return
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    if (reducedMotion?.matches) return

    const main = document.querySelector('main')
    if (!main) return

    const processed = new Set<HTMLElement>()
    const revealed = new Set<HTMLElement>()
    let frame = 0

    const observer = new IntersectionObserver(
      (entries) => {
        const visible: HTMLElement[] = []
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          const target = entry.target as HTMLElement
          if (!target.isConnected || revealed.has(target)) continue
          revealed.add(target)
          observer.unobserve(target)
          visible.push(target)
        }
        if (visible.length === 0) return
        visible.sort((a, b) =>
          a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1,
        )
        gsap.to(visible, {
          y: 0,
          autoAlpha: 1,
          duration: 0.5,
          ease: 'power2.out',
          stagger: visible.length > 1 ? 0.035 : 0,
          overwrite: 'auto',
          clearProps: 'transform,opacity,visibility,willChange',
        })
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.01 },
    )

    const register = (elements: HTMLElement[]) => {
      for (const element of elements) {
        if (processed.has(element)) continue
        if (element.closest(EXCLUDED_SELECTOR)) continue
        processed.add(element)
        gsap.set(element, { y: 16, autoAlpha: 0, willChange: 'transform, opacity' })
        observer.observe(element)
      }
    }

    const scan = () => {
      const currentMain = document.querySelector('main')
      if (!currentMain) return
      register(collectCandidates(currentMain))
    }

    scan()

    const mutationObserver = new MutationObserver((mutations) => {
      const hasAddedNodes = mutations.some(
        (mutation) => mutation.type === 'childList' && mutation.addedNodes.length > 0,
      )
      if (!hasAddedNodes) return
      if (frame) window.cancelAnimationFrame(frame)
      frame = window.requestAnimationFrame(() => {
        frame = 0
        scan()
      })
    })

    mutationObserver.observe(main, { childList: true, subtree: true })

    return () => {
      if (frame) window.cancelAnimationFrame(frame)
      mutationObserver.disconnect()
      observer.disconnect()
      for (const element of processed) {
        gsap.killTweensOf(element)
        gsap.set(element, { clearProps: 'all' })
      }
    }
  }, [pathname])

  return null
}
