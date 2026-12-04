import { describe, it, expect } from 'vitest'
import { pickAnchor, computeTargetScrollTop, type ItemRect, type Anchor } from '../src/core/anchor'

const item = (key: string, top: number, bottom: number): ItemRect => ({ key, top, bottom })

describe('pickAnchor', () => {
  it('returns null for an empty list', () => {
    expect(pickAnchor([], 0, 0, 1)).toBeNull()
  })
  it('returns null when every item is above the viewport', () => {
    expect(pickAnchor([item('a', -200, -100)], 0, 300, 1)).toBeNull()
  })
  it('skips items fully above the viewport', () => {
    const items = [item('a', -200, -100), item('b', -100, 50)]
    expect(pickAnchor(items, 0, 300, 1)?.key).toBe('b')
  })
  it('gives a negative offset to a partially scrolled-off item', () => {
    expect(pickAnchor([item('a', -40, 60)], 0, 500, 1)?.offset).toBe(-40)
  })
  it('picks the first visible item when several are visible', () => {
    const items = [item('a', 10, 110), item('b', 110, 210)]
    expect(pickAnchor(items, 0, 0, 1)?.key).toBe('a')
  })
})

describe('computeTargetScrollTop', () => {
  const anchor: Anchor = { key: 'a', offset: 20, scrollTop: 500, savedAt: 1 }
  it('returns the current scrollTop when nothing moved', () => {
    expect(computeTargetScrollTop(item('a', 20, 120), 0, 500, anchor)).toBe(500)
  })
  it('compensates when content loaded above and pushed the item down', () => {
    expect(computeTargetScrollTop(item('a', 1000, 1100), 0, 0, anchor)).toBe(980)
  })
})