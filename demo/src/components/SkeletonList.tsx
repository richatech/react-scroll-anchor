export function SkeletonList() {
  return (
    <div className="skeleton-list" aria-label="Loading orders">
      {Array.from({ length: 8 }, (_, index) => (
        <div className="skeleton-row" key={index} aria-hidden="true">
          <span className="skeleton-circle" />
          <span className="skeleton-lines"><i /><i /></span>
          <span className="skeleton-badge" />
        </div>
      ))}
    </div>
  )
}
