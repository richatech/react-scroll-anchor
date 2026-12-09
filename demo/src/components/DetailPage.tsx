import type { OrderStatus } from '../data'

interface DetailPageProps {
  id: number
  onNavigate: (path: string) => void
}

export function DetailPage({ id, onNavigate }: DetailPageProps) {
  const statuses: readonly OrderStatus[] = ['Shipped', 'Pending', 'Delivered', 'Cancelled']
  const status = statuses[(id * 3 + Math.floor(id / 4)) % statuses.length]

  return (
    <main className="detail-layout">
      <article className="detail-card">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <button type="button" onClick={() => onNavigate('/')}>Orders</button>
          <span aria-hidden="true">/</span>
          <span>Order #{id}</span>
        </nav>
        <div className="detail-heading">
          <div>
            <p className="eyebrow">Order record</p>
            <h1>Order #{id}</h1>
          </div>
          <span className={`status-badge status-${status.toLowerCase()}`}>{status}</span>
        </div>
        <div className="detail-body">
          <p>Order #{id} was created as part of a deterministic fulfillment record. Its position in this test list remains stable across visits, even when surrounding content changes.</p>
          <p>The order contains {(id * 29) % 6 + 1} line items and is assigned to customer {(id * 17) % 97 + 1}. Dates and operational notes are generated locally without randomness.</p>
          <p>Use browser navigation to return to the list and verify that the saved anchor is restored independently of exact pixel height.</p>
          <p>This detail page intentionally leaves the list scroll container behind. The preserved anchor is available when you return.</p>
        </div>
        <footer className="detail-actions">
          <button type="button" className="secondary-action" onClick={() => window.history.back()}>← Back</button>
          <div>
            <button type="button" disabled={id <= 1} onClick={() => onNavigate(`/item/${id - 1}`)}>Previous</button>
            <button type="button" className="primary-action" onClick={() => onNavigate(`/item/${id + 1}`)}>Next →</button>
          </div>
        </footer>
      </article>
    </main>
  )
}
