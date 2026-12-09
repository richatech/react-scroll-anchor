import { useEffect, useRef, useState } from 'react'
import {
  createAnchorStore,
  createSessionAdapter,
  useScrollAnchor,
  type Anchor,
  type AnchorStore,
} from '../../src'
import { getCurrentPath, navigate, subscribeToPopState } from './router'
import { generateItems } from './data'
import { Header } from './components/Header'
import { SettingsPanel } from './components/SettingsPanel'
import { JumpPanel } from './components/JumpPanel'
import { AnchorPanel } from './components/AnchorPanel'
import { HowToPanel } from './components/HowToPanel'
import { ItemList } from './components/ItemList'
import { DetailPage } from './components/DetailPage'

const store: AnchorStore = createAnchorStore(createSessionAdapter(), {
  ttlMs: 30 * 60 * 1000,
})

type Theme = 'light' | 'dark' | 'system'

function App() {
  const [path, setPath] = useState(getCurrentPath())
  const [itemCount, setItemCount] = useState(1000)
  const [loadDelayMs, setLoadDelayMs] = useState(800)
  const [restoreEnabled, setRestoreEnabled] = useState(true)
  const [lateImages, setLateImages] = useState(false)
  const [theme, setTheme] = useState<Theme>(() => {
    const saved = window.localStorage.getItem('demo-theme')
    return saved === 'light' || saved === 'dark' ? saved : 'system'
  })

  useEffect(() => {
    window.history.scrollRestoration = 'manual'
  }, [])

  useEffect(() => subscribeToPopState(() => setPath(getCurrentPath())), [])

  useEffect(() => {
    if (theme === 'system') document.documentElement.removeAttribute('data-theme')
    else document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  const navigateTo = (nextPath: string) => {
    navigate(nextPath)
    setPath(getCurrentPath())
  }

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    window.localStorage.setItem('demo-theme', next)
  }

  const changeItemCount = (count: number) => {
    store.clear('/', 'demo-list')
    setItemCount(count)
  }

  const detailMatch = /^\/item\/([^/]+)$/.exec(path)

  return (
    <>
      <Header theme={theme} onThemeToggle={toggleTheme} />
      {path === '/' ? (
        <ListPage
          itemCount={itemCount}
          loadDelayMs={loadDelayMs}
          restoreEnabled={restoreEnabled}
          lateImages={lateImages}
          navigateTo={navigateTo}
          onItemCountChange={changeItemCount}
          onLoadDelayChange={setLoadDelayMs}
          onRestoreChange={setRestoreEnabled}
          onLateImagesChange={setLateImages}
        />
      ) : detailMatch ? (
        <DetailPage id={Number(detailMatch[1]) || 1} onNavigate={navigateTo} />
      ) : (
        <main className="detail-layout"><section className="detail-card"><h1>Page not found</h1><button type="button" className="primary-action" onClick={() => navigateTo('/')}>Back to Orders</button></section></main>
      )}
    </>
  )
}

interface ListPageProps {
  itemCount: number
  loadDelayMs: number
  restoreEnabled: boolean
  lateImages: boolean
  navigateTo: (path: string) => void
  onItemCountChange: (count: number) => void
  onLoadDelayChange: (delay: number) => void
  onRestoreChange: (enabled: boolean) => void
  onLateImagesChange: (enabled: boolean) => void
}

function ListPage(props: ListPageProps) {
  const [items, setItems] = useState<ReturnType<typeof generateItems>>([])
  const [loading, setLoading] = useState(true)
  const [savedAnchor, setSavedAnchor] = useState<Anchor | null>(null)
  const [liveScrollTop, setLiveScrollTop] = useState(0)
  const [statusMessage, setStatusMessage] = useState('')
  const uniqueScopeId = useRef(`demo-list-${crypto.randomUUID()}`)
  const scopeId = props.restoreEnabled ? 'demo-list' : uniqueScopeId.current
  const containerRef = useScrollAnchor<HTMLDivElement>({ locationKey: '/', scopeId, store, timeoutMs: 3000 })
  const reloadScrollTop = useRef<number | null>(null)
  const initialLoad = useRef(true)

  useEffect(() => {
    const preserveScroll = !initialLoad.current
    if (preserveScroll) {
      reloadScrollTop.current = containerRef.current?.scrollTop ?? 0
    } else {
      reloadScrollTop.current = null
      initialLoad.current = false
    }

    setItems([])
    setLoading(true)
    const timeoutId = window.setTimeout(() => {
      setItems(generateItems(props.itemCount))
      setLoading(false)
      if (preserveScroll) {
        window.requestAnimationFrame(() => {
          if (containerRef.current && reloadScrollTop.current !== null) {
            containerRef.current.scrollTop = reloadScrollTop.current
          }
        })
      }
    }, props.loadDelayMs)
    return () => window.clearTimeout(timeoutId)
  }, [props.itemCount, props.loadDelayMs])

  useEffect(() => {
    const readSavedAnchor = () => {
      setSavedAnchor(store.load('/', 'demo-list', Date.now()))
      setLiveScrollTop(containerRef.current?.scrollTop ?? 0)
    }
    readSavedAnchor()
    const intervalId = window.setInterval(readSavedAnchor, 250)
    return () => window.clearInterval(intervalId)
  }, [containerRef])

  const jumpTo = (target: number | '25%' | '50%' | '75%' | 'bottom') => {
    const container = containerRef.current
    if (!container) {
      setStatusMessage('The list container is not available yet.')
      return
    }
    if (loading) {
      setStatusMessage('Items are not loaded yet.')
      return
    }
    if (target === 'bottom') {
      container.scrollTop = container.scrollHeight
      setStatusMessage('Scrolled to the bottom.')
      return
    }

    let id: number
    if (typeof target === 'number') id = target
    else {
      const fraction = target === '25%' ? 0.25 : target === '50%' ? 0.5 : 0.75
      id = Math.max(1, Math.ceil(props.itemCount * fraction))
    }

    const element = container.querySelector<HTMLElement>(`[data-anchor-key="item-${id}"]`)
    if (!element) {
      setStatusMessage(`Item ${id} does not exist yet.`)
      return
    }

    container.scrollTop += element.getBoundingClientRect().top - container.getBoundingClientRect().top
    setStatusMessage(`Jumped to item ${id}.`)
  }

  const resetSaved = () => {
    store.clear('/', 'demo-list')
    setSavedAnchor(null)
    setStatusMessage('Saved position reset.')
  }

  return (
    <main className="demo-main">
      <aside className="sidebar" aria-label="Scroll restoration test controls">
        <SettingsPanel
          itemCount={props.itemCount} loadDelayMs={props.loadDelayMs}
          restoreEnabled={props.restoreEnabled} lateImages={props.lateImages}
          onItemCountChange={props.onItemCountChange} onLoadDelayChange={props.onLoadDelayChange}
          onRestoreChange={props.onRestoreChange} onLateImagesChange={props.onLateImagesChange}
        />
        <JumpPanel itemCount={props.itemCount} onJump={jumpTo} />
        <AnchorPanel anchor={savedAnchor} scrollTop={liveScrollTop} onReset={resetSaved} />
        <HowToPanel />
      </aside>
      <div className="list-column">
        <ItemList items={items} loading={loading} lateImages={props.lateImages} containerRef={containerRef} onNavigate={props.navigateTo} />
      </div>
      <div className="status-live" role="status" aria-live="polite">{statusMessage}</div>
    </main>
  )
}

export default App
