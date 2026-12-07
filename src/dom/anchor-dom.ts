import { pickAnchor, computeTargetScrollTop, type Anchor } from '../core/anchor'

const items = (c: HTMLElement) =>
  Array.from(c.querySelectorAll<HTMLElement>('[data-anchor-key]'))

export function captureAnchor(container: HTMLElement): Anchor | null {
  const viewportTop = container.getBoundingClientRect().top
  const rects = items(container).map((el) => {
    const r = el.getBoundingClientRect()
    return { key: el.dataset.anchorKey ?? '', top: r.top, bottom: r.bottom }
  })
  return pickAnchor(rects, viewportTop, container.scrollTop, Date.now())
}

export function restoreAnchor(container: HTMLElement, anchor: Anchor): boolean {
  const el = items(container).find((e) => e.dataset.anchorKey === anchor.key)
  if (!el) return false
  const r = el.getBoundingClientRect()
  const viewportTop = container.getBoundingClientRect().top
  container.scrollTop = computeTargetScrollTop(
    { key: anchor.key, top: r.top, bottom: r.bottom },
    viewportTop, container.scrollTop, anchor
  )
  return true
}