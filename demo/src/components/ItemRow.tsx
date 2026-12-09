import { memo, useEffect, useState } from 'react'
import { imageDelayForId, initialsForName, type OrderItem } from '../data'

interface ItemRowProps {
  item: OrderItem
  lateImages: boolean
  onNavigate: (path: string) => void
}

export const ItemRow = memo(function ItemRow({ item, lateImages, onNavigate }: ItemRowProps) {
  const [imageLoaded, setImageLoaded] = useState(!lateImages || !item.hasImage)

  useEffect(() => {
    if (!lateImages || !item.hasImage) {
      setImageLoaded(true)
      return
    }
    setImageLoaded(false)
    const timeoutId = window.setTimeout(() => setImageLoaded(true), imageDelayForId(item.id))
    return () => window.clearTimeout(timeoutId)
  }, [item.id, item.hasImage, lateImages])

  const statusClass = item.status.toLowerCase()
  const hue = (item.id * 137) % 360

  return (
    <li data-anchor-key={`item-${item.id}`} className="order-row">
      <a
        href={`/item/${item.id}`}
        onClick={(event) => {
          event.preventDefault()
          onNavigate(`/item/${item.id}`)
        }}
        className="order-link"
      >
        <span className="avatar" style={{ background: `hsl(${hue} 58% 42%)` }} aria-hidden="true">
          {initialsForName(item.customerName)}
        </span>
        <span className="order-copy">
          <strong>{item.title}</strong>
          <span className="order-subtitle">{item.subtitle}</span>
          {item.description && <span className="order-description">{item.description}</span>}
          {item.tags.length > 0 && (
            <span className="tag-row">
              {item.tags.map((tag) => <span className="tag" key={tag}>{tag}</span>)}
            </span>
          )}
          {item.hasImage && (
            <span className={imageLoaded ? 'image-placeholder is-loaded' : 'image-placeholder'} aria-label="Order thumbnail">
              {imageLoaded && <span>ORDER IMAGE</span>}
            </span>
          )}
        </span>
        <span className={`status-badge status-${statusClass}`}>{item.status}</span>
        <time className="order-date">{item.date}</time>
        <span className="chevron" aria-hidden="true">›</span>
      </a>
    </li>
  )
})
