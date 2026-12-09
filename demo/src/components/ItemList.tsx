import type { RefObject } from 'react'
import type { OrderItem } from '../data'
import { ItemRow } from './ItemRow'
import { SkeletonList } from './SkeletonList'

interface ItemListProps {
  items: readonly OrderItem[]
  loading: boolean
  lateImages: boolean
  containerRef: RefObject<HTMLDivElement | null>
  onNavigate: (path: string) => void
}

export function ItemList({ items, loading, lateImages, containerRef, onNavigate }: ItemListProps) {
  return (
    <section className={loading ? 'list-card' : 'list-card is-loaded'} aria-labelledby="orders-title">
      <header className="list-card-header">
        <div>
          <h2 id="orders-title">Orders</h2>
          <p>{items.length ? `${items.length.toLocaleString()} records` : 'Preparing records'}</p>
        </div>
        <span className={loading ? 'status-chip loading-chip' : 'status-chip'}>
          {loading ? 'Loading' : `${items.length.toLocaleString()} items`}
        </span>
      </header>
      <div ref={containerRef} className="scroll-container" aria-busy={loading}>
        {loading ? (
          <SkeletonList />
        ) : (
          <ul className="order-list">
            {items.map((item) => (
              <ItemRow key={item.id} item={item} lateImages={lateImages} onNavigate={onNavigate} />
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
