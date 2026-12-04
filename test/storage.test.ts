import { describe, expect, it } from 'vitest'
import type { Anchor } from '../src/core/anchor'
import {
  createAnchorStore,
  createMemoryAdapter,
  createSessionAdapter,
  type StorageAdapter,
} from '../src/core/storage'

const anchor: Anchor = {
  key: 'item-a',
  offset: -20,
  scrollTop: 500,
  savedAt: 100,
}

describe('anchor store', () => {
  it('round-trips an anchor', () => {
    const store = createAnchorStore(createMemoryAdapter(), { ttlMs: 1000 })

    store.save('/page', 'main', anchor)

    expect(store.load('/page', 'main', 200)).toEqual(anchor)
  })

  it('returns null when nothing is saved', () => {
    const store = createAnchorStore(createMemoryAdapter(), { ttlMs: 1000 })

    expect(store.load('/missing', 'main', 100)).toBeNull()
  })

  it('returns null after the TTL has expired', () => {
    const store = createAnchorStore(createMemoryAdapter(), { ttlMs: 100 })

    store.save('/page', 'main', anchor)

    expect(store.load('/page', 'main', 201)).toBeNull()
  })

  it('keeps different scopeIds separate', () => {
    const store = createAnchorStore(createMemoryAdapter(), { ttlMs: 1000 })
    const secondAnchor = { ...anchor, key: 'item-b', scrollTop: 900 }

    store.save('/page', 'scope-a', anchor)
    store.save('/page', 'scope-b', secondAnchor)

    expect(store.load('/page', 'scope-a', 200)?.key).toBe('item-a')
    expect(store.load('/page', 'scope-b', 200)?.key).toBe('item-b')
  })

  it('returns null (no throw) for corrupted JSON', () => {
    const adapter: StorageAdapter = {
      get: () => '{bad json',
      set: () => undefined,
      remove: () => undefined,
    }
    const store = createAnchorStore(adapter, { ttlMs: 1000 })

    expect(() => store.load('/page', 'main', 200)).not.toThrow()
    expect(store.load('/page', 'main', 200)).toBeNull()
  })

  it('createSessionAdapter falls back to memory when sessionStorage is unavailable', () => {
    const adapter = createSessionAdapter()

    adapter.set('key', 'value')

    expect(adapter.get('key')).toBe('value')
  })
})
