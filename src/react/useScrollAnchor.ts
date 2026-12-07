import { useEffect, useRef } from 'react'
import { captureAnchor, restoreAnchor } from '../dom/anchor-dom'
import { createAnchorStore, createSessionAdapter, type AnchorStore } from '../core/storage'

const defaultStore = createAnchorStore(createSessionAdapter(), { ttlMs: 30 * 60 * 1000 })

export interface UseScrollAnchorOptions {
  locationKey: string
  scopeId: string
  store?: AnchorStore
}

export function useScrollAnchor<T extends HTMLElement>(
  { locationKey, scopeId, store = defaultStore }: UseScrollAnchorOptions
) {
  const ref = useRef<T>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const saved = store.load(locationKey, scopeId, Date.now())
    if (saved) restoreAnchor(el, saved) // v0: no waiting

    let raf = 0
    const save = () => {
      const a = captureAnchor(el)
      if (a) store.save(locationKey, scopeId, a)
    }
    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(save)
    }
    el.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      el.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [locationKey, scopeId, store])

  return ref
}