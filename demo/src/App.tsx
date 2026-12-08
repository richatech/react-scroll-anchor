import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import {
  createAnchorStore,
  createSessionAdapter,
  useScrollAnchor,
  type AnchorStore,
} from '../../src'
import './App.css'
import { getCurrentPath, navigate, subscribeToPopState } from './router'

const store: AnchorStore = createAnchorStore(createSessionAdapter(), {
  ttlMs: 30 * 60 * 1000,
})

interface AppProps {}

function App(_props: AppProps) {
  const [path, setPath] = useState(getCurrentPath())
  const [loadDelayMs, setLoadDelayMs] = useState(800)
  const [restoreEnabled, setRestoreEnabled] = useState(true)

  useEffect(() => {
    window.history.scrollRestoration = 'manual'
  }, [])

  useEffect(() => subscribeToPopState(() => setPath(getCurrentPath())), [])

  const navigateTo = (nextPath: string) => {
    navigate(nextPath)
    setPath(getCurrentPath())
  }

  const detailMatch = /^\/item\/([^/]+)$/.exec(path)

  return (
    <main className="demo-shell">
      <header className="demo-header">
        <h1>Async Scroll Anchor Demo</h1>
        <div className="controls">
          <label>
            Load delay
            <select
              value={loadDelayMs}
              onChange={(event: ChangeEvent<HTMLSelectElement>) =>
                setLoadDelayMs(Number(event.target.value))
              }
            >
              <option value={0}>0 ms</option>
              <option value={800}>800 ms</option>
              <option value={2000}>2000 ms</option>
              <option value={5000}>5000 ms</option>
            </select>
          </label>
          <label>
            <input
              type="checkbox"
              checked={restoreEnabled}
              onChange={(event) => setRestoreEnabled(event.target.checked)}
            />
            Restore enabled
          </label>
        </div>
      </header>

      {path === '/' ? (
        <ListPage
          path={path}
          loadDelayMs={loadDelayMs}
          restoreEnabled={restoreEnabled}
          navigateTo={navigateTo}
        />
      ) : detailMatch ? (
        <DetailPage id={decodeURIComponent(detailMatch[1])} />
      ) : (
        <section>
          <p>Unknown route</p>
          <button type="button" onClick={() => navigateTo('/')}>Go to list</button>
        </section>
      )}
    </main>
  )
}

interface ListPageProps {
  path: string
  loadDelayMs: number
  restoreEnabled: boolean
  navigateTo: (path: string) => void
}

function ListPage({ path, loadDelayMs, restoreEnabled, navigateTo }: ListPageProps) {
  const [items, setItems] = useState<number[]>([])
  const [jumpMessage, setJumpMessage] = useState('')
  const [debugText, setDebugText] = useState('none')

  // A unique scope disables restoration for this mount; the fixed scope enables it.
  const uniqueScopeId = useRef(`demo-list-${crypto.randomUUID()}`)
  const scopeId = restoreEnabled ? 'demo-list' : uniqueScopeId.current
  const containerRef = useScrollAnchor<HTMLDivElement>({
    locationKey: path,
    scopeId,
    store,
    timeoutMs: 3000,
  })

  useEffect(() => {
    setItems([])
    const timeoutId = window.setTimeout(() => {
      setItems(Array.from({ length: 300 }, (_, index) => index + 1))
    }, loadDelayMs)
    return () => window.clearTimeout(timeoutId)
  }, [loadDelayMs])

  useEffect(() => {
    const readDebugState = () => {
      const anchor = store.load(path, 'demo-list', Date.now())
      if (!anchor) {
        setDebugText('none')
        return
      }
      const scrollTop = containerRef.current?.scrollTop ?? 0
      setDebugText(`key=${anchor.key}, offset=${anchor.offset}, scrollTop=${scrollTop}`)
    }

    readDebugState()
    const intervalId = window.setInterval(readDebugState, 250)
    return () => window.clearInterval(intervalId)
  }, [path, containerRef])

  const jumpToItem = () => {
    const item = containerRef.current?.querySelector<HTMLElement>(
      '[data-anchor-key="item-120"]',
    )
    if (!item) {
      setJumpMessage('Item 120 is not loaded yet.')
      return
    }
    item.scrollIntoView({ block: 'start' })
    setJumpMessage('Jumped to item 120.')
  }

  return (
    <section className="list-page">
      <div className="debug-panel">
        <strong>Saved anchor:</strong> <span>{debugText}</span>
        <button type="button" onClick={jumpToItem}>Jump to item 120</button>
        {jumpMessage && <span className="jump-message">{jumpMessage}</span>}
      </div>

      {items.length === 0 ? (
        <div className="loading">Loading...</div>
      ) : null}
      <div ref={containerRef} className="scroll-container">
        {items.map((id) => (
          <div
            key={id}
            data-anchor-key={`item-${id}`}
            className="list-item"
            style={{ height: 40 + ((id * 37) % 5) * 12 }}
            role="link"
            tabIndex={0}
            onClick={() => navigateTo(`/item/${id}`)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault()
                navigateTo(`/item/${id}`)
              }
            }}
          >
            Item {id}
          </div>
        ))}
      </div>
    </section>
  )
}

function DetailPage({ id }: { id: string }) {
  return (
    <section className="detail-page">
      <h2>Item {id}</h2>
      <button type="button" onClick={() => window.history.back()}>Back</button>
      <p>Also try the browser Back button.</p>
    </section>
  )
}

export default App
