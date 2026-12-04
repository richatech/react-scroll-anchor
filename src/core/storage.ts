import type { Anchor } from './anchor'

export interface StorageAdapter {
  get(key: string): string | null
  set(key: string, value: string): void
  remove(key: string): void
}
export function createMemoryAdapter(): StorageAdapter {
  const values = new Map<string, string>()
  return {
    get: (key) => values.get(key) ?? null,
    set: (key, value) => {
      values.set(key, value)
    },
    remove: (key) => {
      values.delete(key)
    },
  }
}

// Must never throw: falls back to memory if sessionStorage is missing or blocked.
export function createSessionAdapter(): StorageAdapter {
  const memory = createMemoryAdapter()

  try {
    const sessionStorage = globalThis.sessionStorage
    if (!sessionStorage) return memory

    return {
      get: (key) => {
        try {
          return sessionStorage.getItem(key)
        } catch {
          return memory.get(key)
        }
      },
      set: (key, value) => {
        try {
          sessionStorage.setItem(key, value)
        } catch {
          memory.set(key, value)
        }
      },
      remove: (key) => {
        try {
          sessionStorage.removeItem(key)
        } catch {
          memory.remove(key)
        }
      },
    }
  } catch {
    return memory
  }
}

export interface AnchorStore {
  save(locationKey: string, scopeId: string, anchor: Anchor): void
  load(locationKey: string, scopeId: string, now: number): Anchor | null
  clear(locationKey: string, scopeId: string): void
}
export function createAnchorStore(
  adapter: StorageAdapter,
  opts: { ttlMs: number; prefix?: string },
): AnchorStore {
  const prefix = opts.prefix ?? 'react-scroll-anchor'

  const keyFor = (locationKey: string, scopeId: string): string =>
    `${prefix}:${scopeId}:${locationKey}`

  return {
    save: (locationKey, scopeId, anchor) => {
      adapter.set(keyFor(locationKey, scopeId), JSON.stringify(anchor))
    },
    load: (locationKey, scopeId, now) => {
      const key = keyFor(locationKey, scopeId)
      const value = adapter.get(key)
      if (value === null) return null

      try {
        const anchor = JSON.parse(value) as Anchor
        if (now - anchor.savedAt > opts.ttlMs) {
          adapter.remove(key)
          return null
        }
        return anchor
      } catch {
        adapter.remove(key)
        return null
      }
    },
    clear: (locationKey, scopeId) => {
      adapter.remove(keyFor(locationKey, scopeId))
    },
  }
}