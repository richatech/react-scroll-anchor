import type { Anchor } from '../core/anchor'
import { restoreAnchor } from './anchor-dom'

export type RestoreOutcome = 'restored' | 'fallback' | 'timeout' | 'cancelled'

export interface RestoreOptions {
  timeoutMs?: number
  onDone?: (outcome: RestoreOutcome) => void
}

const USER_EVENTS = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const

// Returns a cancel function. Tries now, then retries on DOM changes,
// until the anchor item appears, the timeout hits, or the user interacts.
export function restore(
  container: HTMLElement,
  anchor: Anchor,
  { timeoutMs = 3000, onDone }: RestoreOptions = {}
): () => void {
  let finished = false
  let raf = 0

  const finish = (outcome: RestoreOutcome) => {
    if (finished) return
    finished = true
    cancelAnimationFrame(raf)
    clearTimeout(timer)
    observer.disconnect()
    USER_EVENTS.forEach((e) => container.removeEventListener(e, onUser))
    onDone?.(outcome)
  }

  const attempt = () => {
    if (!finished && restoreAnchor(container, anchor)) finish('restored')
  }
  const onUser = () => finish('cancelled')

  const observer = new MutationObserver(() => {
    cancelAnimationFrame(raf)
    raf = requestAnimationFrame(attempt)
  })

  const timer = setTimeout(() => {
    // Last resort: use the saved pixel position if it is reachable.
    const maxScroll = container.scrollHeight - container.clientHeight
    if (anchor.scrollTop <= maxScroll) {
      container.scrollTop = anchor.scrollTop
      finish('fallback')
    } else {
      finish('timeout')
    }
  }, timeoutMs)

  observer.observe(container, { childList: true, subtree: true })
  USER_EVENTS.forEach((e) =>
    container.addEventListener(e, onUser, { passive: true })
  )

  attempt() // try immediately, before waiting for any mutation
  return () => finish('cancelled')
}