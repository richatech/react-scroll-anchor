export interface ItemRect { key: string; top: number; bottom: number }
export interface Anchor { key: string; offset: number; scrollTop: number; savedAt: number }

// Rects and viewportTop must share one coordinate space
// (e.g. getBoundingClientRect values).
export function pickAnchor(
  items: readonly ItemRect[],
  viewportTop: number,
  scrollTop: number,
  now: number,
): Anchor | null {
  const first = items.find((item) => item.bottom > viewportTop)
  if (!first) return null
  return { key: first.key, offset: first.top - viewportTop, scrollTop, savedAt: now }
}

export function computeTargetScrollTop(
  item: ItemRect,
  viewportTop: number,
  currentScrollTop: number,
  anchor: Anchor,
): number {
  return currentScrollTop + (item.top - viewportTop - anchor.offset)
}