// @vitest-environment jsdom

import { act, fireEvent, render } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Anchor } from '../src/core/anchor'
import { createAnchorStore, createMemoryAdapter, type AnchorStore } from '../src/core/storage'
import { useScrollAnchor } from '../src/react/useScrollAnchor'

let frameCallbacks: FrameRequestCallback[]

beforeEach(() => {
  frameCallbacks = []
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    frameCallbacks.push(callback)
    return frameCallbacks.length
  })
  vi.stubGlobal('cancelAnimationFrame', (_handle: number) => undefined)
  vi.spyOn(Date, 'now').mockReturnValue(1000)
})

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

function runPendingAnimationFrames(): void {
  const callbacks = frameCallbacks.splice(0)
  for (const callback of callbacks) callback(1000)
}

interface TestComponentProps {
  store: AnchorStore
}

function TestComponent({ store }: TestComponentProps) {
  const ref = useScrollAnchor<HTMLDivElement>({
    locationKey: '/test',
    scopeId: 'main',
    store,
  })

  return (
    <div ref={ref}>
      <div data-anchor-key="item-a">Item</div>
    </div>
  )
}

describe('useScrollAnchor', () => {
  it('saves an anchor after a scroll event', () => {
    const store = createAnchorStore(createMemoryAdapter(), { ttlMs: 10_000 })
    const { container } = render(<TestComponent store={store} />)
    const scrollContainer = container.firstElementChild as HTMLDivElement
    const item = scrollContainer.firstElementChild as HTMLDivElement

    vi.spyOn(scrollContainer, 'getBoundingClientRect').mockReturnValue({
      top: 0,
    } as DOMRect)
    vi.spyOn(item, 'getBoundingClientRect').mockReturnValue({
      top: -40,
      bottom: 60,
    } as DOMRect)
    scrollContainer.scrollTop = 500

    fireEvent.scroll(scrollContainer)
    act(() => runPendingAnimationFrames())

    expect(store.load('/test', 'main', 1000)).toEqual({
      key: 'item-a',
      offset: -40,
      scrollTop: 500,
      savedAt: 1000,
    })
  })

  it("restores scrollTop on mount when a saved anchor's item exists", () => {
    const store = createAnchorStore(createMemoryAdapter(), { ttlMs: 10_000 })
    const saved: Anchor = { key: 'item-a', offset: 20, scrollTop: 500, savedAt: Date.now() }
    store.save('/test', 'main', saved)

    const spy = vi
      .spyOn(HTMLElement.prototype, 'getBoundingClientRect')
      .mockImplementation(function (this: HTMLElement) {
        if (this.dataset.anchorKey === 'item-a') {
          return { top: 520, bottom: 620 } as DOMRect   // 500px below the container top
        }
        return { top: 0, bottom: 500 } as DOMRect
      })

    const { container } = render(<TestComponent store={store} />)
    const scrollContainer = container.firstElementChild as HTMLDivElement

    expect(scrollContainer.scrollTop).toBe(500)
    spy.mockRestore()
  })

  it("does nothing when the saved anchor's item is missing", () => {
    const store = createAnchorStore(createMemoryAdapter(), { ttlMs: 10_000 })
    const saved: Anchor = { key: 'missing', offset: 20, scrollTop: 500, savedAt: 1000 }

    store.save('/test', 'main', saved)

    const { container } = render(<TestComponent store={store} />)
    const scrollContainer = container.firstElementChild as HTMLDivElement
    scrollContainer.scrollTop = 123

    expect(scrollContainer.scrollTop).toBe(123)
  })

  it('captures the latest anchor synchronously on unmount', () => {
    const store = createAnchorStore(createMemoryAdapter(), { ttlMs: 10_000 })
    const { container, unmount } = render(<TestComponent store={store} />)
    const scrollContainer = container.firstElementChild as HTMLDivElement
    const item = scrollContainer.firstElementChild as HTMLDivElement

    vi.spyOn(scrollContainer, 'getBoundingClientRect').mockReturnValue({
      top: 0,
    } as DOMRect)
    vi.spyOn(item, 'getBoundingClientRect').mockReturnValue({
      top: -40,
      bottom: 60,
    } as DOMRect)
    scrollContainer.scrollTop = 500

    fireEvent.scroll(scrollContainer)
    unmount()

    expect(store.load('/test', 'main', 1000)).toEqual({
      key: 'item-a',
      offset: -40,
      scrollTop: 500,
      savedAt: 1000,
    })
  })
})
