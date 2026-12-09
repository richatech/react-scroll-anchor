import { useEffect, useRef } from 'react'
import { captureAnchor } from '../dom/anchor-dom'
import { createAnchorStore, createSessionAdapter, type AnchorStore } from '../core/storage'
import { restore } from '../dom/restore'

const defaultStore = createAnchorStore(createSessionAdapter(), { ttlMs: 30 * 60 * 1000 })

export interface UseScrollAnchorOptions {
  locationKey: string
  scopeId: string
  store?: AnchorStore
  timeoutMs?: number
}

export function useScrollAnchor<T extends HTMLElement>(
  { locationKey, scopeId, store = defaultStore, timeoutMs = 3000}: UseScrollAnchorOptions
) {
  const ref = useRef<T>(null)

 useEffect(() => {
  const el = ref.current
  if (!el) return
  let disposed = false
  let stopSaving = () => {}

  const startSaving = () => {
    if (disposed) return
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
    stopSaving = () => {
      el.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(raf)
    }
  }

  const saved = store.load(locationKey, scopeId, Date.now())
  let cancelRestore = () => {}
  if (saved) {
    cancelRestore = restore(el, saved, { timeoutMs, onDone: startSaving })
  } else {
    startSaving()
  }

  return () => {
    disposed = true
    cancelRestore()
    const anchor = captureAnchor(el)
    if (anchor) store.save(locationKey, scopeId, anchor)
    stopSaving()
  }
}, [locationKey, scopeId, store, timeoutMs])

  return ref
}